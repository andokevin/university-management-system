const express = require('express');
const personController = require('../controllers/personController');
const router = express.Router();

// Routes principales CRUD
router.get('/:id', personController.getPersonById);
router.post('/', personController.createPerson);
router.put('/:id', personController.updatePerson);
router.delete('/:id', personController.deletePerson);

// Routes de recherche et consultation
router.get('/national-id/:nationalId', personController.getPersonByNationalId);
router.get('/search/:term', personController.searchPersons);
router.get('/type/:type', personController.getPersonsByType);
router.get('/:id/full-profile', personController.getPersonFullProfile);
router.get('/:id/relationships', personController.getPersonRelationships);

// Routes spécifiques
router.patch('/:id/contact', personController.updatePersonContact);
router.post('/check-duplicate', personController.checkDuplicatePerson);
router.get('/stats/overview', personController.getPersonStats);

module.exports = router;