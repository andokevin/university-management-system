const express = require('express');
const teacherController = require('../controllers/teacherController');
const router = express.Router();

router.get('/university/:universityId', teacherController.getTeacherByUniversity);
router.get('/title/:title', teacherController.getTeachersByAcademicTitle);

router.get('/', teacherController.getAllTeachers);
router.get('/:id', teacherController.getTeacherById);
router.post('/', teacherController.createTeacher);
router.put('/:id', teacherController.updateTeacher);
router.delete('/:id', teacherController.deleteTeacher);
router.get('/:id/courses', teacherController.getTeacherWithCourses);

module.exports = router;
