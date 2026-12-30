const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Course = require('../models/Course');

/**
 * Normalize a date value to UTC midnight (00:00:00.000Z).
 * @param {string|Date} dateInput
 * @returns {Date|null}
 */
const normalizeDate = (dateInput) => {
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
};

/**
 * @desc    Mark attendance for a student in a course
 * @route   POST /api/attendance
 * @access  Private
 */
const markAttendance = async (req, res, next) => {
  try {
    const { student, course, date, status, remarks } = req.body;

    const normalizedDate = normalizeDate(date || new Date());
    if (!normalizedDate) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Please use YYYY-MM-DD.',
      });
    }

    const [studentExists, courseExists] = await Promise.all([
      Student.findById(student),
      Course.findById(course),
    ]);

    if (!studentExists) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    if (!courseExists) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    const attendance = await Attendance.create({
      student,
      course,
      date: normalizedDate,
      status,
      remarks: remarks || '',
      markedBy: req.user._id,
    });

    const populated = await attendance.populate([
      { path: 'student', select: 'name rollNumber department' },
      { path: 'course', select: 'title code' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Attendance marked successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get attendance records with optional filters and pagination
 * @route   GET /api/attendance
 * @access  Private
 */
const getAttendance = async (req, res, next) => {
  try {
    const { student, course, status, date, startDate, endDate, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (student) filter.student = student;
    if (course) filter.course = course;
    if (status) filter.status = status.toLowerCase();

    if (date) {
      const normalized = normalizeDate(date);
      if (!normalized) {
        return res.status(400).json({
          success: false,
          message: 'Invalid date format. Please use YYYY-MM-DD.',
        });
      }
      filter.date = normalized;
    } else if (startDate || endDate) {
      filter.date = {};
      if (startDate) {
        const start = normalizeDate(startDate);
        if (!start) {
          return res.status(400).json({ success: false, message: 'Invalid startDate format' });
        }
        filter.date.$gte = start;
      }
      if (endDate) {
        const end = normalizeDate(endDate);
        if (!end) {
          return res.status(400).json({ success: false, message: 'Invalid endDate format' });
        }
        filter.date.$lte = end;
      }
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [records, total] = await Promise.all([
      Attendance.find(filter)
        .populate('student', 'name rollNumber department')
        .populate('course', 'title code')
        .populate('markedBy', 'name email')
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Attendance.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: records.length,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
      data: records,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an attendance record by ID
 * @route   PUT /api/attendance/:id
 * @access  Private
 */
const updateAttendance = async (req, res, next) => {
  try {
    const updateData = {};

    if (req.body.status !== undefined) updateData.status = req.body.status;
    if (req.body.remarks !== undefined) updateData.remarks = req.body.remarks;
    if (req.body.date !== undefined) {
      const normalized = normalizeDate(req.body.date);
      if (!normalized) {
        return res.status(400).json({
          success: false,
          message: 'Invalid date format. Please use YYYY-MM-DD.',
        });
      }
      updateData.date = normalized;
    }

    const attendance = await Attendance.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate('student', 'name rollNumber department')
      .populate('course', 'title code');

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Attendance updated successfully',
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an attendance record by ID
 * @route   DELETE /api/attendance/:id
 * @access  Private
 */
const deleteAttendance = async (req, res, next) => {
  try {
    const attendance = await Attendance.findByIdAndDelete(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Attendance record deleted successfully',
      data: { id: attendance._id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  markAttendance,
  getAttendance,
  updateAttendance,
  deleteAttendance,
};
