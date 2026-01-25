const express = require('express');
const courseTeacherController = require('../controllers/courseTeacherController');
const router = express.Router();

// Routes spécifiques (doivent être avant les routes avec paramètres)
router.get('/teacher/:teacherId', courseTeacherController.getCourseTeachersByTeacher);
router.get('/course/:courseId', courseTeacherController.getCourseTeachersByCourse);
router.get('/year/:year', courseTeacherController.getCourseTeachersByAcademicYear);

// Routes principales CRUD
router.get('/', courseTeacherController.getAllCourseTeachers);
router.get('/:courseId', courseTeacherController.getCourseTeacherById);
router.post('/', courseTeacherController.createCourseTeacher);
router.put('/:courseId', courseTeacherController.updateCourseTeacher);
router.delete('/:courseId', courseTeacherController.deleteCourseTeacher);

module.exports = router;
