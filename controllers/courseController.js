const Course = require('../models/Course');
const Teacher = require('../models/Teacher');

/**
 * @desc    Add a new course
 * @route   POST /api/courses
 * @access  Private
 */
const addCourse = async (req, res, next) => {
  try {
    if (req.body.teacher === '') {
      req.body.teacher = null;
    }
    const { teacher } = req.body;

    if (teacher) {
      const existingTeacher = await Teacher.findById(teacher);
      if (!existingTeacher) {
        return res.status(404).json({
          success: false,
          message: 'Assigned teacher not found',
        });
      }
    }

    const course = await Course.create(req.body);
    const populatedCourse = await course.populate('teacher', 'name email subject');

    res.status(201).json({
      success: true,
      message: 'Course added successfully',
      data: populatedCourse,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all courses with optional search, filter, and pagination
 * @route   GET /api/courses
 * @access  Private
 */
const getAllCourses = async (req, res, next) => {
  try {
    const { search, department, status, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { code: regex }, { department: regex }];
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

    const [courses, total] = await Promise.all([
      Course.find(filter)
        .populate('teacher', 'name email subject')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Course.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: courses.length,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
      data: courses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single course by ID
 * @route   GET /api/courses/:id
 * @access  Private
 */
const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate(
      'teacher',
      'name email phone subject department'
    );

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a course by ID
 * @route   PUT /api/courses/:id
 * @access  Private
 */
const updateCourse = async (req, res, next) => {
  try {
    if (req.body.teacher === '') {
      req.body.teacher = null;
    }
    const { teacher } = req.body;

    if (teacher) {
      const existingTeacher = await Teacher.findById(teacher);
      if (!existingTeacher) {
        return res.status(404).json({
          success: false,
          message: 'Assigned teacher not found',
        });
      }
    }

    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('teacher', 'name email subject');

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Course updated successfully',
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a course by ID
 * @route   DELETE /api/courses/:id
 * @access  Private
 */
const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Course deleted successfully',
      data: { id: course._id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
};
