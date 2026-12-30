const express = require('express');
const router = express.Router();
const {
  markAttendance,
  getAttendance,
  updateAttendance,
  deleteAttendance,
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId, requireFields } = require('../middleware/validateMiddleware');

router.use(protect);

router
  .route('/')
  .post(requireFields(['student', 'course', 'status']), markAttendance)
  .get(getAttendance);

router
  .route('/:id')
  .put(validateObjectId(), updateAttendance)
  .delete(validateObjectId(), deleteAttendance);

module.exports = router;
