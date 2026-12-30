const express = require('express');
const router = express.Router();
const {
  addTeacher,
  getAllTeachers,
  getTeacherById,
  updateTeacher,
  deleteTeacher,
} = require('../controllers/teacherController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId, requireFields } = require('../middleware/validateMiddleware');

router.use(protect);

router
  .route('/')
  .post(requireFields(['name', 'email', 'phone', 'subject', 'department']), addTeacher)
  .get(getAllTeachers);

router
  .route('/:id')
  .get(validateObjectId(), getTeacherById)
  .put(validateObjectId(), updateTeacher)
  .delete(validateObjectId(), deleteTeacher);

module.exports = router;
