require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Course = require('../models/Course');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Teacher.deleteMany({}),
      Course.deleteMany({}),
      Student.deleteMany({}),
      Attendance.deleteMany({}),
    ]);

    console.log('Cleared existing collections...');

    // 1. Create sample admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@school.com',
      password: 'Password123!',
      role: 'admin',
    });

    // 2. Create sample teachers
    const teachers = await Teacher.insertMany([
      {
        name: 'Dr. Alan Turing',
        email: 'alan.turing@school.com',
        phone: '+1-555-0101',
        subject: 'Algorithms & Computation',
        department: 'Computer Science',
        qualification: 'Ph.D. in Computer Science',
        experienceYears: 12,
        status: 'active',
      },
      {
        name: 'Prof. Marie Curie',
        email: 'marie.curie@school.com',
        phone: '+1-555-0102',
        subject: 'Applied Physics',
        department: 'Physics',
        qualification: 'Ph.D. in Physics',
        experienceYears: 15,
        status: 'active',
      },
      {
        name: 'Dr. Katherine Johnson',
        email: 'katherine.johnson@school.com',
        phone: '+1-555-0103',
        subject: 'Linear Algebra & Calculus',
        department: 'Mathematics',
        qualification: 'Ph.D. in Mathematics',
        experienceYears: 10,
        status: 'active',
      },
    ]);

    // 3. Create sample courses
    const courses = await Course.insertMany([
      {
        title: 'Data Structures & Algorithms',
        code: 'CS201',
        description: 'Core data structures, graph algorithms, and complexity analysis.',
        credits: 4,
        department: 'Computer Science',
        teacher: teachers[0]._id,
        status: 'active',
      },
      {
        title: 'Database Management Systems',
        code: 'CS301',
        description: 'Relational databases, SQL, NoSQL, indexing, and transactions.',
        credits: 3,
        department: 'Computer Science',
        teacher: teachers[0]._id,
        status: 'active',
      },
      {
        title: 'Quantum Mechanics I',
        code: 'PHY202',
        description: 'Introduction to wave mechanics and quantum systems.',
        credits: 4,
        department: 'Physics',
        teacher: teachers[1]._id,
        status: 'active',
      },
      {
        title: 'Linear Algebra',
        code: 'MATH105',
        description: 'Vector spaces, matrices, eigenvalues, and linear transformations.',
        credits: 3,
        department: 'Mathematics',
        teacher: teachers[2]._id,
        status: 'active',
      },
    ]);

    // 4. Create sample students
    const students = await Student.insertMany([
      {
        name: 'Aarav Sharma',
        email: 'aarav.sharma@student.com',
        rollNumber: 'CS2026001',
        phone: '+1-555-1001',
        gender: 'male',
        dateOfBirth: new Date('2005-03-15'),
        address: '123 Maple Street',
        department: 'Computer Science',
        semester: 3,
        courses: [courses[0]._id, courses[1]._id],
        status: 'active',
      },
      {
        name: 'Priya Patel',
        email: 'priya.patel@student.com',
        rollNumber: 'CS2026002',
        phone: '+1-555-1002',
        gender: 'female',
        dateOfBirth: new Date('2005-07-22'),
        address: '456 Oak Avenue',
        department: 'Computer Science',
        semester: 3,
        courses: [courses[0]._id, courses[3]._id],
        status: 'active',
      },
      {
        name: 'Liam OConnor',
        email: 'liam.oconnor@student.com',
        rollNumber: 'PHY2026001',
        phone: '+1-555-1003',
        gender: 'male',
        dateOfBirth: new Date('2004-11-08'),
        address: '789 Pine Road',
        department: 'Physics',
        semester: 4,
        courses: [courses[2]._id, courses[3]._id],
        status: 'active',
      },
      {
        name: 'Sofia Martinez',
        email: 'sofia.martinez@student.com',
        rollNumber: 'MATH2026001',
        phone: '+1-555-1004',
        gender: 'female',
        dateOfBirth: new Date('2006-01-19'),
        address: '321 Cedar Lane',
        department: 'Mathematics',
        semester: 2,
        courses: [courses[3]._id],
        status: 'active',
      },
      {
        name: 'Noah Kim',
        email: 'noah.kim@student.com',
        rollNumber: 'CS2026003',
        phone: '+1-555-1005',
        gender: 'male',
        dateOfBirth: new Date('2004-09-30'),
        address: '654 Birch Blvd',
        department: 'Computer Science',
        semester: 5,
        courses: [courses[1]._id],
        status: 'active',
      },
      {
        name: 'Maya Chen',
        email: 'maya.chen@student.com',
        rollNumber: 'PHY2026002',
        phone: '+1-555-1006',
        gender: 'female',
        dateOfBirth: new Date('2003-05-12'),
        address: '987 Elm Court',
        department: 'Physics',
        semester: 6,
        courses: [courses[2]._id],
        status: 'graduated',
      },
    ]);

    // 5. Create sample attendance records for today (UTC midnight)
    const now = new Date();
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

    await Attendance.insertMany([
      {
        student: students[0]._id,
        course: courses[0]._id,
        date: today,
        status: 'present',
        remarks: 'On time',
        markedBy: adminUser._id,
      },
      {
        student: students[1]._id,
        course: courses[0]._id,
        date: today,
        status: 'present',
        remarks: 'Participated in lab',
        markedBy: adminUser._id,
      },
      {
        student: students[2]._id,
        course: courses[2]._id,
        date: today,
        status: 'absent',
        remarks: 'Medical leave',
        markedBy: adminUser._id,
      },
      {
        student: students[3]._id,
        course: courses[3]._id,
        date: today,
        status: 'present',
        remarks: '',
        markedBy: adminUser._id,
      },
      {
        student: students[4]._id,
        course: courses[1]._id,
        date: today,
        status: 'late',
        remarks: 'Arrived 10 minutes late',
        markedBy: adminUser._id,
      },
    ]);

    console.log('Sample data seeded successfully!');
    console.log('Demo Login -> Email: admin@school.com | Password: Password123!');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`Seeder Error: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
