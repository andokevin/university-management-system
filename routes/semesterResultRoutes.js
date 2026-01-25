const express = require('express');
const semesterResultController = require('../controllers/semesterResultController');
const router = express.Router();

// Routes principales CRUD
router.get('/', semesterResultController.getAllSemesterResults);
router.get('/:id', semesterResultController.getSemesterResultById);
router.post('/', semesterResultController.createSemesterResult);
router.put('/:id', semesterResultController.updateSemesterResult);
router.delete('/:id', semesterResultController.deleteSemesterResult);

// Routes de recherche et consultation
router.get('/registration/:registrationId', semesterResultController.getSemesterResultsByRegistration);
router.get('/semester/:semesterId', semesterResultController.getSemesterResultsBySemester);
router.get('/student/:studentId', semesterResultController.getSemesterResultsByStudent);
router.get('/search/:term', semesterResultController.searchSemesterResults);

// Routes de calcul et génération
router.post('/calculate', semesterResultController.calculateSemesterResult);
router.post('/generate', semesterResultController.createOrUpdateSemesterResult);
router.post('/semester/:semesterId/update-ranking', semesterResultController.updateSemesterRanking);

// Routes de gestion avancée
router.patch('/semester/:semesterId/bulk-update', semesterResultController.bulkUpdateSemesterResults);

// Routes de statistiques et rapports
router.get('/semester/:semesterId/stats', semesterResultController.getSemesterResultStats);
router.get('/student/:studentId/progress', semesterResultController.getStudentAcademicProgress);
router.get('/semester/:semesterId/top-performing', semesterResultController.getTopPerformingStudents);

module.exports = router;