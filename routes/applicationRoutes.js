const express = require('express');
const applicationController = require('../controllers/applicationController');
const router = express.Router();

// Routes principales CRUD
router.get('/', applicationController.getAllApplications);
router.get('/:id', applicationController.getApplicationById);
router.post('/', applicationController.createApplication);
router.put('/:id', applicationController.updateApplication);
router.delete('/:id', applicationController.deleteApplication);

// Routes de recherche et consultation
router.get('/prospective/:prospectiveId', applicationController.getApplicationsByprospective);
router.get('/competition/:competitionId', applicationController.getApplicationsByCompetition);
router.get('/status/:status', applicationController.getApplicationsByStatus);
router.get('/search/:term', applicationController.searchApplications);
router.get('/pending/count', applicationController.getPendingApplicationsCount);

// Routes de gestion des statuts
router.patch('/:id/status', applicationController.updateApplicationStatus);
router.post('/:id/validate', applicationController.validateApplication);
router.post('/:id/reject', applicationController.rejectApplication);
router.post('/:id/select', applicationController.selectApplication);
router.post('/bulk-update', applicationController.bulkUpdateApplicationStatus);

// Routes administratives
router.get('/stats/overview', applicationController.getApplicationStats);
router.get('/expired/list', applicationController.getApplicationsWithExpiredCompetitions);
router.post('/auto-reject-expired', applicationController.autoRejectExpiredApplications);
router.get('/:id/timeline', applicationController.getApplicationTimeline);

module.exports = router;