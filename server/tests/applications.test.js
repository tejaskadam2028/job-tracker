process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Application = require('../src/models/Application');
const User = require('../src/models/User');

let mongod;
const valid = { company: 'Acme Corp', role: 'Backend Intern', location: 'Pune' };
const bearer = (t) => ({ Authorization: `Bearer ${t}` });

async function register(email = 'tejas@example.com') {
  const res = await request(app).post('/api/auth/register').send({ name: 'Tejas', email, password: 'password123' });
  return res.body.token;
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await User.init(); // make sure the unique email index exists
});
afterEach(async () => {
  await Application.deleteMany({});
  await User.deleteMany({});
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe('auth', () => {
  it('registers, hashes the password and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Tejas', email: 'A@Example.com', password: 'password123' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toMatchObject({ email: 'a@example.com' });
    expect(res.body.user.password).toBeUndefined();
    const stored = await User.findOne({ email: 'a@example.com' }).select('+password');
    expect(stored.password).not.toBe('password123');
  });

  it('validates registration input and rejects duplicate email', async () => {
    const bad = await request(app).post('/api/auth/register').send({ name: 'T', email: 'x', password: '123' });
    expect(bad.status).toBe(400);
    expect(Object.keys(bad.body.errors)).toEqual(expect.arrayContaining(['name', 'email', 'password']));
    await register();
    const dup = await request(app).post('/api/auth/register').send({ name: 'Tejas', email: 'tejas@example.com', password: 'password123' });
    expect(dup.status).toBe(409);
  });

  it('logs in with correct credentials only', async () => {
    await register();
    const ok = await request(app).post('/api/auth/login').send({ email: 'tejas@example.com', password: 'password123' });
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeTruthy();
    expect((await request(app).post('/api/auth/login').send({ email: 'tejas@example.com', password: 'wrong-pass' })).status).toBe(401);
    expect((await request(app).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'password123' })).status).toBe(401);
    expect((await request(app).post('/api/auth/login').send({ email: { $gt: '' }, password: 'x' })).status).toBe(401);
  });

  it('GET /me returns the current user', async () => {
    const token = await register();
    const res = await request(app).get('/api/auth/me').set(bearer(token));
    expect(res.body.user.email).toBe('tejas@example.com');
  });

  it('blocks missing, malformed and tampered tokens', async () => {
    expect((await request(app).get('/api/applications')).status).toBe(401);
    expect((await request(app).get('/api/applications').set(bearer('garbage'))).status).toBe(401);
    const token = await register();
    expect((await request(app).get('/api/applications').set(bearer(token + 'x'))).status).toBe(401);
  });
});

describe('ownership', () => {
  it("user B cannot read, edit, change status of or delete user A's application", async () => {
    const a = await register('a@example.com');
    const b = await register('b@example.com');
    const id = (await request(app).post('/api/applications').set(bearer(a)).send(valid)).body.data._id;

    expect((await request(app).get(`/api/applications/${id}`).set(bearer(b))).status).toBe(404);
    expect((await request(app).put(`/api/applications/${id}`).set(bearer(b)).send({ role: 'Hacked' })).status).toBe(404);
    expect((await request(app).patch(`/api/applications/${id}/status`).set(bearer(b)).send({ status: 'Offer' })).status).toBe(404);
    expect((await request(app).delete(`/api/applications/${id}`).set(bearer(b))).status).toBe(404);

    const mine = await request(app).get(`/api/applications/${id}`).set(bearer(a));
    expect(mine.body.data.role).toBe('Backend Intern');
  });

  it('lists and counts only the current user\'s data', async () => {
    const a = await register('a@example.com');
    const b = await register('b@example.com');
    await request(app).post('/api/applications').set(bearer(a)).send(valid);
    await request(app).post('/api/applications').set(bearer(a)).send({ ...valid, company: 'Beta' });
    await request(app).post('/api/applications').set(bearer(b)).send(valid);

    expect((await request(app).get('/api/applications').set(bearer(a))).body.data).toHaveLength(2);
    expect((await request(app).get('/api/applications').set(bearer(b))).body.data).toHaveLength(1);
    expect((await request(app).get('/api/applications/stats').set(bearer(a))).body.total).toBe(2);
  });

  it('cannot assign an application to another user via the body', async () => {
    const a = await register('a@example.com');
    const b = await register('b@example.com');
    const bUser = await User.findOne({ email: 'b@example.com' });
    await request(app).post('/api/applications').set(bearer(a)).send({ ...valid, user: bUser._id.toString() });
    expect((await request(app).get('/api/applications').set(bearer(b))).body.data).toHaveLength(0);
    expect((await request(app).get('/api/applications').set(bearer(a))).body.data).toHaveLength(1);
  });
});

describe('applications (authenticated)', () => {
  let token;
  beforeEach(async () => { token = await register(); });
  const as = (method, url) => request(app)[method](url).set(bearer(token));

  it('creates with defaults', async () => {
    const res = await as('post', '/api/applications').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ company: 'Acme Corp', status: 'Applied' });
  });

  it('rejects missing fields, invalid status/URL, malformed JSON', async () => {
    const miss = await as('post', '/api/applications').send({ company: '' });
    expect(miss.status).toBe(400);
    expect(miss.body.errors).toHaveProperty('role');
    const bad = await as('post', '/api/applications').send({ ...valid, status: 'Hired!', jobUrl: 'nope' });
    expect(Object.keys(bad.body.errors)).toEqual(expect.arrayContaining(['status', 'jobUrl']));
    const json = await as('post', '/api/applications').set('Content-Type', 'application/json').send('{bad');
    expect(json.status).toBe(400);
  });

  it('lists with filter, search and regex-safety', async () => {
    await as('post', '/api/applications').send({ ...valid, company: 'Alpha', status: 'Interview' });
    await as('post', '/api/applications').send({ ...valid, company: 'Beta', role: 'Data Analyst' });
    expect((await as('get', '/api/applications?status=Interview')).body.data.map((d) => d.company)).toEqual(['Alpha']);
    expect((await as('get', '/api/applications?search=analyst')).body.data.map((d) => d.company)).toEqual(['Beta']);
    expect((await as('get', '/api/applications?status=Nope')).status).toBe(400);
    expect((await as('get', '/api/applications?search=(')).status).toBe(200);
  });

  it('gets, updates, patches status, deletes; handles bad/unknown ids', async () => {
    const id = (await as('post', '/api/applications').send(valid)).body.data._id;
    expect((await as('put', `/api/applications/${id}`).send({ role: 'SDE Intern' })).body.data.role).toBe('SDE Intern');
    expect((await as('patch', `/api/applications/${id}/status`).send({ status: 'Offer' })).body.data.status).toBe('Offer');
    expect((await as('patch', `/api/applications/${id}/status`).send({ status: 'x' })).status).toBe(400);
    expect((await as('delete', `/api/applications/${id}`)).status).toBe(204);
    expect((await as('get', `/api/applications/${id}`)).status).toBe(404);
    expect((await as('get', '/api/applications/123')).status).toBe(400);
  });

  it('stores an optional followUpDate and rejects an invalid one', async () => {
    const withDate = await as('post', '/api/applications').send({ ...valid, followUpDate: '2026-12-25' });
    expect(withDate.status).toBe(201);
    expect(withDate.body.data.followUpDate).toContain('2026-12-25');
    const without = await as('post', '/api/applications').send(valid);
    expect(without.body.data.followUpDate).toBeUndefined();
    const bad = await as('post', '/api/applications').send({ ...valid, followUpDate: 'not-a-date' });
    expect(bad.status).toBe(400);
  });

  it('returns stats per status including zeros', async () => {
    await as('post', '/api/applications').send(valid);
    await as('post', '/api/applications').send({ ...valid, status: 'Offer' });
    const res = await as('get', '/api/applications/stats');
    expect(res.body).toMatchObject({ total: 2, byStatus: { Applied: 1, Offer: 1, Rejected: 0 } });
  });
});

describe('misc', () => {
  it('returns JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/api/nothing');
    expect(res.status).toBe(404);
  });
});
