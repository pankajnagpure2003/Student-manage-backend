const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/dashboard
 * @access  Private
 */
const getDashboardStats = async (req, res, next) => {
  try {
    // Allow optional ?date=YYYY-MM-DD, otherwise default to today (UTC)
    const targetInput = req.query.date ? new Date(req.query.date) : new Date();
    if (Number.isNaN(targetInput.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Please use YYYY-MM-DD.',
      });
    }

    const targetDate = new Date(
      Date.UTC(targetInput.getUTCFullYear(), targetInput.getUTCMonth(), targetInput.getUTCDate())
    );

    const [
      totalStudents,
      totalTeachers,
      totalCourses,
      presentStudents,
      absentStudents,
      lateStudents,
    ] = await Promise.all([
      Student.countDocuments(),
      Teacher.countDocuments(),
      Course.countDocuments(),
      Attendance.countDocuments({ date: targetDate, status: 'present' }),
      Attendance.countDocuments({ date: targetDate, status: 'absent' }),
      Attendance.countDocuments({ date: targetDate, status: 'late' }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        date: targetDate.toISOString().split('T')[0],
        totalStudents,
        totalTeachers,
        totalCourses,
        presentStudents,
        absentStudents,
        lateStudents,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
