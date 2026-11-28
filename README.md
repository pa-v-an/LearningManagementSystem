# LearnHub – MERN Learning Management System

LearnHub is a full-stack learning management system built with React, Vite, Redux Toolkit, React Router, Axios, Node.js, Express, MongoDB and Mongoose.

It includes role-aware authentication (Student, Instructor, Admin), course creation and approval, enrollment, lesson progress, quizzes, reviews, notifications, certificates, seed data, and a responsive starter dashboard.

> **Honest implementation note:** This is a runnable portfolio MVP, not a production-certified Udemy clone. Core workflows are implemented. Cloudinary, Nodemailer, production payment processing, comprehensive PDF certificate rendering, and exhaustive automated test coverage are integration points / future work. Paid courses use a clearly labelled demo checkout and are not marked paid.

## 1. Requirements

- Node.js 20+
- npm 10+
- MongoDB 7+ running locally, or a MongoDB Atlas connection string

## 2. Project structure

```text
LearnHub/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── pages/
│   │   ├── services/
│   │   └── routes/
│   └── .env.example
└── README.md
```

## 3. Install and run

Open **two terminals** from the project root.

### Terminal 1 – Backend

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and configure:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/learnhub
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start MongoDB, then seed demo accounts and courses:

```bash
npm run seed
npm run dev
```

Backend health check: http://localhost:5000/api/health

### Terminal 2 – Frontend

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Run:

```bash
npm run dev
```

Open http://localhost:5173

## 4. Demo accounts

After `npm run seed`:

| Role | Email | Password |
|---|---|---|
| Admin | admin@learnhub.local | Admin@123 |
| Instructor | instructor@learnhub.local | Instructor@123 |
| Student | student@learnhub.local | Student@123 |

These are development-only credentials. Never deploy them.

## 5. Main features

### Student
- Register and log in
- Browse and view published courses
- Enroll in free courses
- See enrolled courses
- Mark lessons complete and persist progress
- Attempt multiple-choice quizzes; score is calculated on the server
- Submit one review per course
- View issued certificates

### Instructor
- Create and edit own courses
- Add course sections and lessons
- Submit courses for admin approval
- View own courses and enrolled students

### Admin
- View platform summary
- View users
- Approve or reject submitted courses

## 6. Architecture

```mermaid
flowchart TD
  UI[React + React Router] --> RTK[Redux Toolkit]
  RTK --> AX[Axios with credentials]
  AX --> API[Express REST API]
  API --> AUTH[Authentication and role middleware]
  AUTH --> CTRL[Controllers]
  CTRL --> MODEL[Mongoose Models]
  MODEL --> DB[(MongoDB)]
```

### Request lifecycle
1. React dispatches an async Redux thunk.
2. Axios sends an HTTP request and includes the HTTP-only cookie.
3. Express routes the request through authentication / authorization middleware.
4. Controller validates request-specific input and calls model operations.
5. Mongoose reads or writes MongoDB.
6. Express returns a JSON response.
7. Redux stores the result and React renders the updated UI.

## 7. Database collections

- **User** – name, email, password hash, role, active status.
- **Course** – title, description, instructor, category, level, price, status, objectives.
- **Section** – course reference, title and order.
- **Lesson** – course and section references, title, description, video URL, duration and preview flag.
- **Enrollment** – student/course references, completed lesson IDs and progress.
- **Quiz** – course reference, title and embedded questions.
- **QuizAttempt** – student/quiz references, submitted answers and server-calculated score.
- **Review** – student/course references, rating and comment.
- **Notification** – recipient, title, message and read status.
- **Certificate** – student/course references and unique certificate ID.

Course sections and lessons are separate collections because instructors need to independently create, edit, delete and reorder them. Quiz questions are embedded because they are normally read and managed with their quiz. Enrollment is its own collection because it stores the relationship and progress state.

## 8. API overview

All routes are prefixed with `/api`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register student/instructor |
| POST | `/auth/login` | Public | Login |
| POST | `/auth/logout` | Authenticated | Clear session cookie |
| GET | `/auth/me` | Authenticated | Current user |
| GET | `/courses` | Public | Published courses |
| GET | `/courses/:id` | Public | Course details |
| POST | `/courses` | Instructor | Create course |
| PUT | `/courses/:id` | Owner/Admin | Update course |
| DELETE | `/courses/:id` | Owner/Admin | Delete draft |
| PATCH | `/courses/:id/submit` | Owner | Submit for review |
| PATCH | `/courses/:id/approve` | Admin | Approve course |
| PATCH | `/courses/:id/reject` | Admin | Reject course |
| POST | `/courses/:courseId/sections` | Instructor/owner | Add section |
| POST | `/sections/:sectionId/lessons` | Instructor/owner | Add lesson |
| POST | `/enrollments/:courseId` | Student | Enroll in free course |
| GET | `/enrollments/my-courses` | Student | My learning |
| POST | `/progress/:lessonId/complete` | Student | Complete lesson |
| POST | `/quizzes/:id/attempt` | Student | Submit quiz |
| POST | `/courses/:courseId/reviews` | Student/enrolled | Create review |
| GET | `/certificates/my-certificates` | Student | List certificates |
| GET | `/admin/dashboard` | Admin | Platform counts |
| GET | `/admin/users` | Admin | List users |
| GET | `/admin/courses/pending` | Admin | List pending course approvals |
| GET | `/instructor/dashboard` | Instructor | Instructor summary |
| GET | `/student/dashboard` | Student | Student summary |

### Example login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "student@learnhub.local",
  "password": "Student@123"
}
```

The server sets an HTTP-only cookie and returns the safe user object. Password hashes are never returned.

## 9. Authentication and security notes

- Passwords are hashed using bcryptjs.
- JWT is stored in an HTTP-only cookie, not localStorage or Redux.
- Backend middleware verifies the JWT and role.
- Instructor course writes verify course ownership.
- Duplicate enrollments and reviews are prevented with compound unique indexes.
- Quiz answers are not returned by the quiz read endpoint; scoring happens on the server.
- Cookie settings are development-aware. Production requires HTTPS, correct `CLIENT_URL`, secure cookies and a deliberate CSRF strategy.
- Add a reverse proxy, HTTPS, stronger rate limiting, audit logging, secrets management and security review before production use.

## 10. Frontend concepts demonstrated

- Functional components and hooks
- React Router nested / protected routes
- Redux Toolkit slices and `createAsyncThunk`
- Axios instance with `withCredentials`
- Conditional rendering and reusable components
- Local state for temporary UI interactions

## 11. Seed data

The seed script clears the LearnHub collections and creates:
- One admin, one instructor and one student
- Three sample courses
- Sections and lessons
- One quiz
- One student enrollment

**Warning:** `npm run seed` resets the seeded collections. Do not run against a database containing data you need.

## 12. Testing

Backend test framework can be added with Jest and Supertest; frontend test framework can be added with Vitest and React Testing Library. This delivery prioritizes runnable core workflows and does not claim a complete passing test suite.

Manual verification checklist:
1. Login as instructor and create a course.
2. Add a section and lesson.
3. Submit course for approval.
4. Login as admin and approve it.
5. Login as student and enroll in the free course.
6. Mark a lesson complete.
7. Submit a quiz attempt.
8. Add a course review.
9. Confirm progress and enrollment remain after refresh.

## 13. Environment variables

### Backend
| Variable | Description |
|---|---|
| `PORT` | Express port |
| `MONGO_URI` | MongoDB connection |
| `JWT_SECRET` | Secret used to sign JWTs |
| `CLIENT_URL` | Allowed frontend origin |
| `NODE_ENV` | `development` or `production` |

### Frontend
| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |

## 14. Known limitations and future enhancements

Not included as fully configured production integrations:
- Real payment gateway and payment reconciliation
- Cloudinary upload credentials and upload UI
- Nodemailer email delivery and password reset flow
- PDF certificate rendering/download
- Advanced charts and reporting
- Full CRUD UI for every admin setting
- Exhaustive automated test suite
- Production CSRF protection and deployment hardening

Recommended future work:
- Payment gateway
- Live classes and real-time chat
- Discussion forums
- AI-powered course recommendations
- Advanced analytics
- Mobile application
- Cloudinary media uploads
- PDF certificates and email notifications

## 15. Deployment outline

- Frontend: Vercel or Netlify
- Backend: Node.js hosting platform
- Database: MongoDB Atlas
- Media: Cloudinary

Set the deployed frontend origin in `CLIENT_URL`. Configure HTTPS and secure cookies in production. Never commit `.env` files.

## 16. Author and license

- Author: **[Student Name]**
- GitHub: **[GitHub Profile URL]**
- License: **MIT** (add a LICENSE file if you choose to distribute under MIT)

---
Built as an educational portfolio project. Review and understand the code before presenting it as your own work.
