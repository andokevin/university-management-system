const express = require('express');
const prospectiveController = require('../controllers/prospectiveController');
const router = express.Router();

// Routes principales CRUD
router.get('/', prospectiveController.getAllProspectives);
router.get('/:id', prospectiveController.getProspectiveById);
router.post('/', prospectiveController.createProspective);
router.put('/:id', prospectiveController.updateProspective);
router.delete('/:id', prospectiveController.deleteProspective);

// Routes spécifiques
router.get('/email/:email', prospectiveController.getProspectiveByEmail);
router.get('/role/:role', prospectiveController.getProspectivesByRole);
router.get('/teachers/courses', prospectiveController.getTeachersWithCourses);
router.patch('/:id/status', prospectiveController.updateProspectiveStatus);
router.get('/stats/overview', prospectiveController.getProspectiveStats);
router.get('/search/:term', prospectiveController.searchProspectives);
router.post('/:id/reassign-courses', prospectiveController.reassignProspectiveCourses);

module.exports = router;