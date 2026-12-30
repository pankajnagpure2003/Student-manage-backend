# Student Management System Frontend

React + Vite frontend integrated with all 6 backend API collections.

## Running the Frontend

1. Start the backend server from the root directory (`http://localhost:5000`):
   ```bash
   npm run dev
   ```
2. Install frontend dependencies and start Vite (`http://localhost:5173`):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Structure
- `src/api/client.js` — Centralized `fetch` wrapper with JWT `Authorization: Bearer <token>` header and `401` auto-logout.
- `src/api/endpoints.js` — Typed/structured service methods for `authApi`, `dashboardApi`, `studentApi`, `teacherApi`, `courseApi`, and `attendanceApi`.
- `src/context/AuthContext.jsx` — Session management (`login`, `register`, `logout`, `getProfile`).
- `src/pages/` — Complete UI for Auth, Dashboard, Students (search/filter/pagination), Teachers, Courses, and Attendance.
