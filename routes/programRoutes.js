const express = require('express');
const programController = require('../controllers/programController');
const router = express.Router();

// Routes principales CRUD
router.get('/', programController.getAllPrograms);
router.get('/:id', programController.getProgramById);
router.post('/', programController.createProgram);
router.put('/:id', programController.updateProgram);
router.delete('/:id', programController.deleteProgram);

// Routes de recherche et consultation
router.get('/university/:universityId', programController.getProgramsByUniversity);
router.get('/level/:level', programController.getProgramsByLevel);
router.get('/field/:field', programController.getProgramsByField);
router.get('/search/:term', programController.searchPrograms);

// Routes de gestion avancée
router.get('/:id/students', programController.getProgramWithStudents);
router.get('/:id/stats', programController.getProgramStats);
router.get('/:id/validate', programController.validateProgramStructure);
router.post('/:id/duplicate', programController.duplicateProgram);

// Routes de statistiques et rapports
router.get('/summary/overview', programController.getProgramsSummary);

module.exports = router;