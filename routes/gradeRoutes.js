const express = require('express');
const gradeController = require('../controllers/gradeController');
const router = express.Router();

// Routes principales CRUD
router.get('/', gradeController.getAllGrades);
router.get('/:id', gradeController.getGradeById);
router.post('/', gradeController.createGrade);
router.put('/:id', gradeController.updateGrade);
router.delete('/:id', gradeController.deleteGrade);

// Routes de recherche et consultation
router.get('/student/:studentId', gradeController.getGradesByStudent);
router.get('/course/:courseId', gradeController.getGradesByCourse);
router.get('/registration/:registrationId', gradeController.getGradesByRegistration);
router.get('/search/:term', gradeController.searchGrades);
router.get('/retake/list', gradeController.getRetakeGrades);

// Routes de gestion
router.patch('/:id/status', gradeController.updateGradeStatus);
router.post('/bulk-create', gradeController.bulkCreateGrades);

// Routes de statistiques et calculs
router.get('/student/:studentId/average', gradeController.calculateStudentAverage);
router.get('/stats/overview', gradeController.getGradeStats);

module.exports = router;