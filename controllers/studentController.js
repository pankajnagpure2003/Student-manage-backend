const Student = require('../models/Student');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');

/**
 * @desc    Add a new student
 * @route   POST /api/students
 * @access  Private
 */
const addStudent = async (req, res, next) => {
  try {
    if (Array.isArray(req.body.courses)) {
      req.body.courses = req.body.courses.filter(Boolean);
    }
    const { courses } = req.body;

    if (Array.isArray(courses) && courses.length > 0) {
      const foundCourses = await Course.countDocuments({ _id: { $in: courses } });
      if (foundCourses !== courses.length) {
        return res.status(400).json({
          success: false,
          message: 'One or more provided course IDs do not exist',
        });
      }
    }

    const student = await Student.create(req.body);
    const populatedStudent = await student.populate('courses', 'title code credits');

    res.status(201).json({
      success: true,
      message: 'Student added successfully',
      data: populatedStudent,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all students with search, filtering, sorting, and pagination
 * @route   GET /api/students
 * @access  Private
 */
const getAllStudents = async (req, res, next) => {
  try {
    const {
      search,
      department,
      semester,
      status,
      gender,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    // Search by name, email, or rollNumber (case-insensitive)
    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { rollNumber: regex }];
    }

    // Exact/case-insensitive filters
    if (department) {
      filter.department = new RegExp(`^${department.trim()}$`, 'i');
    }
    if (semester !== undefined && semester !== '') {
      const parsedSemester = Number(semester);
      if (Number.isNaN(parsedSemester)) {
        return res.status(400).json({
          success: false,
          message: 'Semester filter must be a valid number',
        });
      }
      filter.semester = parsedSemester;
    }
    if (status) {
      filter.status = status.toLowerCase();
    }
    if (gender) {
      filter.gender = gender.toLowerCase();
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    // Sorting
    const allowedSortFields = ['name', 'rollNumber', 'department', 'semester', 'createdAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortOrder = order === 'asc' ? 1 : -1;

    const [students, total] = await Promise.all([
      Student.find(filter)
        .populate('courses', 'title code credits')
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limitNum),
      Student.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limitNum) || 1;

    res.status(200).json({
      success: true,
      count: students.length,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single student by ID
 * @route   GET /api/students/:id
 * @access  Private
 */
const getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id).populate(
      'courses',
      'title code credits department'
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a student by ID
 * @route   PUT /api/students/:id
 * @access  Private
 */
const updateStudent = async (req, res, next) => {
  try {
    if (Array.isArray(req.body.courses)) {
      req.body.courses = req.body.courses.filter(Boolean);
    }
    const { courses } = req.body;

    if (Array.isArray(courses) && courses.length > 0) {
      const foundCourses = await Course.countDocuments({ _id: { $in: courses } });
      if (foundCourses !== courses.length) {
        return res.status(400).json({
          success: false,
          message: 'One or more provided course IDs do not exist',
        });
      }
    }

    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('courses', 'title code credits');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a student by ID
 * @route   DELETE /api/students/:id
 * @access  Private
 */
const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Clean up attendance records belonging to the deleted student
    await Attendance.deleteMany({ student: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
      data: { id: student._id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
