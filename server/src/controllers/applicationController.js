const mongoose = require('mongoose');
const Application = require('../models/Application');
const { STATUSES } = require('../models/Application');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Whitelist of writable fields (prevents mass-assignment of _id, timestamps, etc.)
const WRITABLE_FIELDS = ['company', 'role', 'status', 'location', 'jobUrl', 'appliedDate', 'followUpDate', 'notes'];
const SORT_OPTIONS = ['appliedDate', '-appliedDate', 'company', '-company', 'createdAt', '-createdAt'];

const pickWritable = (body = {}) =>
  Object.fromEntries(WRITABLE_FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Looks up by id AND owner: someone else's record is indistinguishable from a missing one (404).
async function findOr404(id, userId) {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid application id', 400);
  const doc = await Application.findOne({ _id: id, user: userId });
  if (!doc) throw new AppError('Application not found', 404);
  return doc;
}

exports.listApplications = asyncHandler(async (req, res) => {
  const { status, search, sort = '-appliedDate' } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 100);

  const filter = { user: req.user._id };
  if (status) {
    if (!STATUSES.includes(status)) throw new AppError('Invalid status filter', 400);
    filter.status = status;
  }
  if (search && search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ company: rx }, { role: rx }];
  }
  if (!SORT_OPTIONS.includes(sort)) throw new AppError('Invalid sort option', 400);

  const [data, total] = await Promise.all([
    Application.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Application.countDocuments(filter),
  ]);

  res.json({ data, meta: { total, page, limit, pages: Math.ceil(total / limit) || 1 } });
});

exports.getStats = asyncHandler(async (req, res) => {
  const rows = await Application.aggregate([{ $match: { user: req.user._id } }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  rows.forEach((r) => (byStatus[r._id] = r.count));
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  res.json({ total, byStatus });
});

exports.getApplication = asyncHandler(async (req, res) => {
  res.json({ data: await findOr404(req.params.id, req.user._id) });
});

exports.createApplication = asyncHandler(async (req, res) => {
  const doc = await Application.create({ ...pickWritable(req.body), user: req.user._id });
  res.status(201).json({ data: doc });
});

exports.updateApplication = asyncHandler(async (req, res) => {
  const doc = await findOr404(req.params.id, req.user._id);
  doc.set(pickWritable(req.body));
  await doc.save(); // save() runs schema validators on modified paths
  res.json({ data: doc });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const doc = await findOr404(req.params.id, req.user._id);
  if (!req.body || !req.body.status) throw new AppError('Status is required', 400);
  doc.status = req.body.status;
  await doc.save();
  res.json({ data: doc });
});

exports.deleteApplication = asyncHandler(async (req, res) => {
  const doc = await findOr404(req.params.id, req.user._id);
  await doc.deleteOne();
  res.status(204).send();
});
