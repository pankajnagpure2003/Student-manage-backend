const express = require('express');
const router = express.Router();
const {
  addCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
} = require('../controllers/courseController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId, requireFields } = require('../middleware/validateMiddleware');

router.use(protect);

router
  .route('/')
  .post(requireFields(['title', 'code', 'credits', 'department']), addCourse)
  .get(getAllCourses);

router
  .route('/:id')
  .get(validateObjectId(), getCourseById)
  .put(validateObjectId(), updateCourse)
  .delete(validateObjectId(), deleteCourse);

module.exports = router;
