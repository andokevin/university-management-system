const express = require('express');
const universityController = require('../controllers/universityController');
const router = express.Router();

// Routes principales CRUD
router.get('/', universityController.getAllUniversities);
router.get('/:id', universityController.getUniversityById);
router.post('/', universityController.createUniversity);
router.put('/:id', universityController.updateUniversity);
router.delete('/:id', universityController.deleteUniversity);

// Routes spécifiques
router.get('/code/:code', universityController.getUniversityByCode);
router.get('/city/:city', universityController.getUniversitiesByCity);
router.patch('/:id/status', universityController.updateUniversityStatus);
router.get('/:id/stats', universityController.getUniversityStats);
router.get('/stats/national', universityController.getNationalStats);
router.get('/search/:term', universityController.searchUniversities);
router.get('/:id/programs', universityController.getUniversityPrograms);
router.post('/:id/activate', universityController.activateUniversity);
router.get('/:id/prospectives', universityController.getUniversityProspectives);
router.get('/prospective/:prospectiveId', universityController.getUniversityIdByProspectiveId);

module.exports = router;