const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test_jwt_secret';
process.env.NODE_ENV = 'test';

const app = require('../app');

let mongoServer;
let server;
let baseUrl;
let authToken;
let teacherId;
let courseId;
let studentId;
let attendanceId;

const request = async (path, { method = 'GET', body, token } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  return { status: res.status, data };
};

describe('Student Management System API', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  describe('1. Authentication APIs', () => {
    it('registers a new user and returns 201 with JWT', async () => {
      const res = await request('/api/auth/register', {
        method: 'POST',
        body: {
          name: 'Test Admin',
          email: 'testadmin@school.com',
          password: 'Password123!',
          role: 'admin',
        },
      });

      assert.equal(res.status, 201);
      assert.equal(res.data.success, true);
      assert.ok(res.data.data.token);
      assert.equal(res.data.data.user.email, 'testadmin@school.com');
    });

    it('rejects duplicate email registration with 409', async () => {
      const res = await request('/api/auth/register', {
        method: 'POST',
        body: {
          name: 'Duplicate Admin',
          email: 'testadmin@school.com',
          password: 'Password123!',
        },
      });

      assert.equal(res.status, 409);
      assert.equal(res.data.success, false);
    });

    it('logs in user and returns 200 with JWT', async () => {
      const res = await request('/api/auth/login', {
        method: 'POST',
        body: {
          email: 'testadmin@school.com',
          password: 'Password123!',
        },
      });

      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(res.data.data.token);
      authToken = res.data.data.token;
    });

    it('gets current user profile when authenticated', async () => {
      const res = await request('/api/auth/profile', { token: authToken });
      assert.equal(res.status, 200);
      assert.equal(res.data.data.email, 'testadmin@school.com');
    });

    it('rejects unauthenticated profile access with 401', async () => {
      const res = await request('/api/auth/profile');
      assert.equal(res.status, 401);
    });
  });

  describe('2. Teachers APIs', () => {
    it('creates a teacher', async () => {
      const res = await request('/api/teachers', {
        method: 'POST',
        token: authToken,
        body: {
          name: 'Dr. Alan Turing',
          email: 'alan@school.com',
          phone: '555-0101',
          subject: 'Algorithms',
          department: 'Computer Science',
          experienceYears: 10,
        },
      });

      assert.equal(res.status, 201);
      assert.equal(res.data.data.name, 'Dr. Alan Turing');
      teacherId = res.data.data._id;
    });

    it('lists teachers and gets teacher by ID', async () => {
      const listRes = await request('/api/teachers', { token: authToken });
      assert.equal(listRes.status, 200);
      assert.equal(listRes.data.count, 1);

      const getRes = await request(`/api/teachers/${teacherId}`, { token: authToken });
      assert.equal(getRes.status, 200);
      assert.equal(getRes.data.data._id, teacherId);
    });

    it('updates a teacher', async () => {
      const res = await request(`/api/teachers/${teacherId}`, {
        method: 'PUT',
        token: authToken,
        body: { experienceYears: 12 },
      });

      assert.equal(res.status, 200);
      assert.equal(res.data.data.experienceYears, 12);
    });
  });

  describe('3. Courses APIs', () => {
    it('creates a course linked to teacher', async () => {
      const res = await request('/api/courses', {
        method: 'POST',
        token: authToken,
        body: {
          title: 'Data Structures',
          code: 'CS201',
          credits: 4,
          department: 'Computer Science',
          teacher: teacherId,
        },
      });

      assert.equal(res.status, 201);
      assert.equal(res.data.data.code, 'CS201');
      courseId = res.data.data._id;
    });

    it('lists courses, gets by ID, and updates course', async () => {
      const listRes = await request('/api/courses', { token: authToken });
      assert.equal(listRes.status, 200);
      assert.equal(listRes.data.count, 1);

      const getRes = await request(`/api/courses/${courseId}`, { token: authToken });
      assert.equal(getRes.status, 200);

      const updateRes = await request(`/api/courses/${courseId}`, {
        method: 'PUT',
        token: authToken,
        body: { credits: 3 },
      });
      assert.equal(updateRes.status, 200);
      assert.equal(updateRes.data.data.credits, 3);
    });
  });

  describe('4. Students APIs (CRUD + Search, Filter, Pagination)', () => {
    it('adds students and validates missing fields', async () => {
      const badRes = await request('/api/students', {
        method: 'POST',
        token: authToken,
        body: { name: 'Incomplete' },
      });
      assert.equal(badRes.status, 400);

      const res1 = await request('/api/students', {
        method: 'POST',
        token: authToken,
        body: {
          name: 'Aarav Sharma',
          email: 'aarav@student.com',
          rollNumber: 'CS101',
          phone: '555-1001',
          gender: 'male',
          department: 'Computer Science',
          semester: 3,
          courses: [courseId],
        },
      });
      assert.equal(res1.status, 201);
      studentId = res1.data.data._id;

      const res2 = await request('/api/students', {
        method: 'POST',
        token: authToken,
        body: {
          name: 'Priya Patel',
          email: 'priya@student.com',
          rollNumber: 'PHY101',
          phone: '555-1002',
          gender: 'female',
          department: 'Physics',
          semester: 4,
          status: 'inactive',
        },
      });
      assert.equal(res2.status, 201);
    });

    it('supports search, filtering, and pagination', async () => {
      const searchRes = await request('/api/students?search=Aarav', { token: authToken });
      assert.equal(searchRes.status, 200);
      assert.equal(searchRes.data.count, 1);
      assert.equal(searchRes.data.data[0].rollNumber, 'CS101');

      const filterRes = await request('/api/students?department=Physics&status=inactive', {
        token: authToken,
      });
      assert.equal(filterRes.status, 200);
      assert.equal(filterRes.data.count, 1);

      const pageRes = await request('/api/students?page=1&limit=1', { token: authToken });
      assert.equal(pageRes.status, 200);
      assert.equal(pageRes.data.count, 1);
      assert.equal(pageRes.data.pagination.total, 2);
      assert.equal(pageRes.data.pagination.totalPages, 2);
      assert.equal(pageRes.data.pagination.hasNextPage, true);
    });

    it('gets by ID, returns 400 on invalid ID, and updates student', async () => {
      const invalidRes = await request('/api/students/not-an-id', { token: authToken });
      assert.equal(invalidRes.status, 400);

      const getRes = await request(`/api/students/${studentId}`, { token: authToken });
      assert.equal(getRes.status, 200);

      const updateRes = await request(`/api/students/${studentId}`, {
        method: 'PUT',
        token: authToken,
        body: { semester: 4 },
      });
      assert.equal(updateRes.status, 200);
      assert.equal(updateRes.data.data.semester, 4);
    });
  });

  describe('5. Attendance APIs', () => {
    it('marks, lists, and updates attendance', async () => {
      const todayStr = new Date().toISOString().split('T')[0];

      const markRes = await request('/api/attendance', {
        method: 'POST',
        token: authToken,
        body: {
          student: studentId,
          course: courseId,
          date: todayStr,
          status: 'present',
          remarks: 'On time',
        },
      });
      assert.equal(markRes.status, 201);
      attendanceId = markRes.data.data._id;

      // Duplicate attendance for same student, course, date -> 409
      const dupRes = await request('/api/attendance', {
        method: 'POST',
        token: authToken,
        body: {
          student: studentId,
          course: courseId,
          date: todayStr,
          status: 'absent',
        },
      });
      assert.equal(dupRes.status, 409);

      const listRes = await request(`/api/attendance?date=${todayStr}`, { token: authToken });
      assert.equal(listRes.status, 200);
      assert.equal(listRes.data.count, 1);

      const updateRes = await request(`/api/attendance/${attendanceId}`, {
        method: 'PUT',
        token: authToken,
        body: { status: 'absent', remarks: 'Updated to absent' },
      });
      assert.equal(updateRes.status, 200);
      assert.equal(updateRes.data.data.status, 'absent');
    });
  });

  describe('6. Dashboard API', () => {
    it('returns accurate summary counts', async () => {
      const res = await request('/api/dashboard', { token: authToken });
      assert.equal(res.status, 200);
      assert.equal(res.data.data.totalStudents, 2);
      assert.equal(res.data.data.totalTeachers, 1);
      assert.equal(res.data.data.totalCourses, 1);
      assert.equal(res.data.data.presentStudents, 0);
      assert.equal(res.data.data.absentStudents, 1);
    });
  });

  describe('7. Delete & Logout Flows', () => {
    it('deletes attendance, student, course, and teacher', async () => {
      const delAtt = await request(`/api/attendance/${attendanceId}`, {
        method: 'DELETE',
        token: authToken,
      });
      assert.equal(delAtt.status, 200);

      const delStu = await request(`/api/students/${studentId}`, {
        method: 'DELETE',
        token: authToken,
      });
      assert.equal(delStu.status, 200);

      const delCourse = await request(`/api/courses/${courseId}`, {
        method: 'DELETE',
        token: authToken,
      });
      assert.equal(delCourse.status, 200);

      const delTeacher = await request(`/api/teachers/${teacherId}`, {
        method: 'DELETE',
        token: authToken,
      });
      assert.equal(delTeacher.status, 200);
    });

    it('logs out and invalidates the JWT token', async () => {
      const logoutRes = await request('/api/auth/logout', {
        method: 'POST',
        token: authToken,
      });
      assert.equal(logoutRes.status, 200);

      const profileAfterLogout = await request('/api/auth/profile', { token: authToken });
      assert.equal(profileAfterLogout.status, 401);
    });
  });
});
