const express = require('express');
const router = express.Router();
const {
  addStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId, requireFields } = require('../middleware/validateMiddleware');

router.use(protect);

router
  .route('/')
  .post(
    requireFields(['name', 'email', 'rollNumber', 'phone', 'gender', 'department', 'semester']),
    addStudent
  )
  .get(getAllStudents);

router
  .route('/:id')
  .get(validateObjectId(), getStudentById)
  .put(validateObjectId(), updateStudent)
  .delete(validateObjectId(), deleteStudent);

module.exports = router;
