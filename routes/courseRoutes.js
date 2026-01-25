const express = require('express');
const courseController = require('../controllers/courseController');
const router = express.Router();

// Routes principales CRUD
router.get('/', courseController.getAllCourses);
router.get('/:id', courseController.getCourseById);
router.post('/', courseController.createCourse);
router.put('/:id', courseController.updateCourse);
router.delete('/:id', courseController.deleteCourse);

// Routes de recherche et consultation
router.get('/teacher/:teacherId', courseController.getCoursesByTeacher);
router.get('/unit/:unitId', courseController.getCoursesByTeachingUnit);
router.get('/program/:programId', courseController.getCoursesByProgram);
router.get('/search/:term', courseController.searchCourses);
router.get('/unassigned/list', courseController.getCoursesWithoutTeacher);

// Routes de gestion
router.patch('/:id/assign-teacher', courseController.assignTeacherToCourse);
router.post('/bulk-create', courseController.bulkCreateCourses);

// Routes de statistiques et rapports
router.get('/:id/students', courseController.getCourseWithStudents);
router.get('/:id/stats', courseController.getCourseStats);
router.get('/teacher/:teacherId/workload', courseController.getTeacherWorkload);

module.exports = router;