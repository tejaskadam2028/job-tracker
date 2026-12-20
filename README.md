# JobTrack – Job Application Tracker

A MERN stack application that helps students and job seekers manage job and internship applications in one place.

## 1. Problem Statement

During placement season, tracking applications across multiple company portals, emails and spreadsheets becomes difficult. JobTrack provides a centralized platform to organize applications, track recruitment progress and manage follow-up reminders.

## 2. Features

- User registration and login using JWT authentication.
- Secure password hashing with bcryptjs.
- Dashboard with application statistics.
- Add, edit and delete job applications.
- Track six application statuses: Wishlist, Applied, Online Assessment, Interview, Offer and Rejected.
- Search, filter and sort applications.
- Follow-up date reminders.
- Toast notifications and custom delete confirmation.
- Responsive interface for desktop and mobile.
- User-specific application data.

## 3. Technology Stack

- **Frontend:** React 18, Vite, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT, bcryptjs
- **Testing:** Jest, Supertest, mongodb-memory-server
- **Tools:** VS Code, Code0, Git, GitHub

## 4. Application Architecture

```text
React + Vite
     |
   REST API
     |
Node.js + Express
     |
Middleware + Controllers
     |
   Mongoose
     |
   MongoDB
```

The project follows a modular client-server architecture with separate components, hooks, routes, controllers, middleware and database models.

## 5. Database Design

**User Collection:** Stores name, email and bcrypt-hashed password.

**Application Collection:** Stores company, role, status, location, job URL, applied date, follow-up date, notes and user reference.

Each application belongs to a specific authenticated user.

## 6. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | User registration |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/applications` | List applications |
| POST | `/api/applications` | Create application |
| GET | `/api/applications/:id` | Get application |
| PUT | `/api/applications/:id` | Update application |
| PATCH | `/api/applications/:id/status` | Update status |
| DELETE | `/api/applications/:id` | Delete application |
| GET | `/api/applications/stats` | Dashboard statistics |

Application endpoints require JWT authentication.

## 7. Installation and Setup

**Prerequisites:** Node.js 18+, npm and MongoDB.

Clone the repository:

```bash
git clone https://github.com/tejaskadam2028/job-tracker.git
cd job-tracker
```

Install dependencies:

```bash
npm install --prefix server
npm install --prefix client
```

Create `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/job-tracker
JWT_SECRET=your_private_secret
```

Start the backend in Terminal 1:

```bash
cd server
npm run dev
```

Start the frontend in Terminal 2:

```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

Keep `.env` private and never commit credentials to GitHub.

## 8. Testing

Run backend tests:

```bash
cd server
npm test
```

Run the frontend production build:

```bash
cd client
npm run build
```

Manual testing covers registration, login, application CRUD, status updates, search, filters and MongoDB persistence.

## 9. Screenshots and Demonstration

Add actual screenshots of:
- Login and registration.
- Dashboard.
- Applications list.
- Add/Edit modal.
- Notifications and confirmation dialog.

Store screenshots in `docs/screenshots/`.

The application currently runs locally; no hosted demonstration is provided.

## 10. AI-Assisted Development – Code0

The Code0 VS Code extension was used for the following development activities:

| Activity | How Code0 helped | Independent verification |
|---|---|---|
| Project architecture analysis | Explained frontend, backend, database and API structure | Inspected project files and component structure |
| MongoDB schema review | Reviewed Mongoose models, validation and indexes | Checked model files and MongoDB records |
| Authentication and security review | Analyzed JWT, bcrypt, protected routes and ownership checks | Reviewed middleware, controllers and tested authentication |

Code0 assisted with understanding and reviewing the implementation. Its recommendations were evaluated rather than accepted automatically.

## 11. Known Limitations

- JWT is stored in localStorage, which introduces an XSS-related security risk.
- No password reset or email verification.
- No frontend automated tests.
- The interface currently loads the first 50 applications.
- In-memory MongoDB data resets when the backend restarts if `MONGODB_URI` is not configured.

## 12. GitHub Repository

**Repository:** https://github.com/tejaskadam2028/job-tracker

**Project:** JobTrack – Job Application Tracker

**Developer:** Tejas Kadam
