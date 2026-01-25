const express = require('express');
const semesterController = require('../controllers/semesterController');
const router = express.Router();

// Routes principales CRUD
router.get('/', semesterController.getAllSemesters);
router.get('/:id', semesterController.getSemesterById);
router.post('/', semesterController.createSemester);
router.put('/:id', semesterController.updateSemester);
router.delete('/:id', semesterController.deleteSemester);

// Routes de recherche et consultation
router.get('/specialization/:specializationId', semesterController.getSemestersBySpecialization);
router.get('/program/:programId', semesterController.getSemestersByProgram);
router.get('/current/list', semesterController.getCurrentSemesters);
router.get('/search/:term', semesterController.searchSemesters);

// Routes de gestion avancée
router.get('/:id/stats', semesterController.getSemesterStats);
router.get('/:id/progress', semesterController.getSemesterProgress);
router.post('/bulk-create', semesterController.bulkCreateSemesters);

// Routes d'analyse de performance
router.get('/performance/low', semesterController.getSemestersWithLowPerformance);

module.exports = router;