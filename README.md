# Student Management System Backend

A clean, beginner-friendly REST API for managing students, courses, teachers, attendance, and dashboard analytics, built with **Node.js**, **Express.js**, **MongoDB (Mongoose)**, and **JWT Authentication**.

---

## Folder Structure

```text
Student-Management Backend/
├── config/
│   └── db.js                                      # MongoDB connection setup
├── controllers/
│   ├── authController.js                          # Register, Login, Logout, Profile
│   ├── studentController.js                       # Student CRUD + search/filter/pagination
│   ├── courseController.js                        # Course CRUD
│   ├── teacherController.js                       # Teacher CRUD
│   ├── attendanceController.js                    # Attendance CRUD
│   └── dashboardController.js                     # Dashboard summary counts
├── middleware/
│   ├── authMiddleware.js                          # JWT verification & logout blacklist
│   ├── errorMiddleware.js                         # 404 & global error handler
│   └── validateMiddleware.js                      # ObjectId & required fields validation
├── models/
│   ├── User.js
│   ├── Student.js
│   ├── Course.js
│   ├── Teacher.js
│   └── Attendance.js
├── routes/
│   ├── authRoutes.js
│   ├── studentRoutes.js
│   ├── courseRoutes.js
│   ├── teacherRoutes.js
│   ├── attendanceRoutes.js
│   └── dashboardRoutes.js
├── seeder/
│   └── seedData.js                                # Sample/demo data script
├── postman/
│   └── Student_Management_System.postman_collection.json
├── tests/
│   └── api.test.js                                # Automated integration tests
├── .env                                           # Environment variables
├── .env.example                                   # Example environment variables
├── app.js                                         # Express app configuration
├── server.js                                      # Entry point (DB + HTTP server)
└── package.json
```

---

## Prerequisites

- **Node.js** (v18 or higher recommended)
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas connection string)
- **Postman** (optional, for testing APIs)

---

## Installation & Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (already included for local development) and update values if needed:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://127.0.0.1:27017/student_management
   JWT_SECRET=super_secret_jwt_key_change_in_production
   JWT_EXPIRES_IN=7d
   ```

3. **Seed sample/demo data (optional):**
   ```bash
   npm run seed
   ```
   This populates 1 admin user, 3 teachers, 4 courses, 6 students, and today's attendance records.
   - **Demo Login Email:** `admin@school.com`
   - **Demo Login Password:** `Password123!`

4. **Start the server:**
   - Development (with auto-reload):
     ```bash
     npm run dev
     ```
   - Production:
     ```bash
     npm start
     ```

5. **Run automated tests:**
   ```bash
   npm test
   ```
   *(Uses `mongodb-memory-server`, so tests run without requiring a running local MongoDB instance.)*

---

## API Endpoints

All endpoints (except `/api/auth/register` and `/api/auth/login`) require a Bearer token in the `Authorization` header:
```text
Authorization: Bearer <your_jwt_token>
```

### 1. Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user | No |
| `POST` | `/api/auth/login` | Login and receive JWT | No |
| `POST` | `/api/auth/logout` | Invalidate current JWT | Yes |
| `GET` | `/api/auth/profile` | Get logged-in user profile | Yes |

### 2. Students (`/api/students`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/students` | Add a new student | Yes |
| `GET` | `/api/students` | Get all students (search, filter, pagination) | Yes |
| `GET` | `/api/students/:id` | Get a student by ID | Yes |
| `PUT` | `/api/students/:id` | Update a student | Yes |
| `DELETE` | `/api/students/:id` | Delete a student | Yes |

**Student Query Parameters (`GET /api/students`):**
- `search` — Search by name, email, or rollNumber (e.g. `?search=Aarav`)
- `department` — Filter by department (e.g. `?department=Computer Science`)
- `semester` — Filter by semester number (e.g. `?semester=3`)
- `status` — Filter by `active`, `inactive`, or `graduated`
- `gender` — Filter by `male`, `female`, or `other`
- `sortBy` — Sort field (`name`, `rollNumber`, `department`, `semester`, `createdAt`)
- `order` — `asc` or `desc` (default `desc`)
- `page` — Page number (default `1`)
- `limit` — Results per page (default `10`, max `100`)

### 3. Courses (`/api/courses`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/courses` | Add a new course | Yes |
| `GET` | `/api/courses` | Get all courses | Yes |
| `GET` | `/api/courses/:id` | Get a course by ID | Yes |
| `PUT` | `/api/courses/:id` | Update a course | Yes |
| `DELETE` | `/api/courses/:id` | Delete a course | Yes |

### 4. Teachers (`/api/teachers`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/teachers` | Add a new teacher | Yes |
| `GET` | `/api/teachers` | Get all teachers | Yes |
| `GET` | `/api/teachers/:id` | Get a teacher by ID | Yes |
| `PUT` | `/api/teachers/:id` | Update a teacher | Yes |
| `DELETE` | `/api/teachers/:id` | Delete a teacher | Yes |

### 5. Attendance (`/api/attendance`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/attendance` | Mark attendance (`present`, `absent`, `late`) | Yes |
| `GET` | `/api/attendance` | Get attendance records (filter by `student`, `course`, `status`, `date`, `startDate`, `endDate`) | Yes |
| `PUT` | `/api/attendance/:id` | Update an attendance record | Yes |
| `DELETE` | `/api/attendance/:id` | Delete an attendance record | Yes |

### 6. Dashboard (`/api/dashboard`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard` | Get `totalStudents`, `totalTeachers`, `totalCourses`, `presentStudents`, `absentStudents`, `lateStudents` (defaults to today; optional `?date=YYYY-MM-DD`) | Yes |

---

## Testing with Postman

1. Open Postman and click **Import**.
2. Select `postman/Student_Management_System.postman_collection.json`.
3. Run **1. Authentication -> Register User** (or **Login User** if you ran `npm run seed`).
4. The collection automatically saves the JWT token to `{{token}}` and newly created resource IDs to `{{teacherId}}`, `{{courseId}}`, `{{studentId}}`, and `{{attendanceId}}`.
"# Student-manage-backend" 
