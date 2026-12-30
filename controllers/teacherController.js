const Teacher = require('../models/Teacher');
const Course = require('../models/Course');

/**
 * @desc    Add a new teacher
 * @route   POST /api/teachers
 * @access  Private
 */
const addTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Teacher added successfully',
      data: teacher,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all teachers with optional search, filter, and pagination
 * @route   GET /api/teachers
 * @access  Private
 */
const getAllTeachers = async (req, res, next) => {
  try {
    const { search, department, status, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { subject: regex }];
    }
    if (department) {
      filter.department = new RegExp(`^${department.trim()}$`, 'i');
    }
    if (status) {
      filter.status = status.toLowerCase();
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [teachers, total] = await Promise.all([
      Teacher.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Teacher.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: teachers.length,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
      data: teachers,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single teacher by ID
 * @route   GET /api/teachers/:id
 * @access  Private
 */
const getTeacherById = async (req, res, next) => {
  try {
    const teacher = await Teacher.findById(req.params.id);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found',
      });
    }

    res.status(200).json({
      success: true,
      data: teacher,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a teacher by ID
 * @route   PUT /api/teachers/:id
 * @access  Private
 */
const updateTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Teacher updated successfully',
      data: teacher,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a teacher by ID
 * @route   DELETE /api/teachers/:id
 * @access  Private
 */
const deleteTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findByIdAndDelete(req.params.id);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found',
      });
    }

    // Unassign teacher from any courses they taught
    await Course.updateMany({ teacher: req.params.id }, { $set: { teacher: null } });

    res.status(200).json({
      success: true,
      message: 'Teacher deleted successfully',
      data: { id: teacher._id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addTeacher,
  getAllTeachers,
  getTeacherById,
  updateTeacher,
  deleteTeacher,
};
