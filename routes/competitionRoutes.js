const express = require('express');
const competitionController = require('../controllers/competitionController');
const router = express.Router();

// Routes principales CRUD
router.get('/', competitionController.getAllCompetitions);
router.get('/:id', competitionController.getCompetitionById);
router.post('/', competitionController.createCompetition);
router.put('/:id', competitionController.updateCompetition);
router.delete('/:id', competitionController.deleteCompetition);

// Routes de recherche et consultation
router.get('/university/:universityId', competitionController.getCompetitionsByUniversity);
router.get('/type/:type', competitionController.getCompetitionsByType);
router.get('/search/:term', competitionController.searchCompetitions);
router.get('/upcoming/list', competitionController.getUpcomingCompetitions);
router.get('/active/list', competitionController.getActiveCompetitions);
router.get('/:id/applications', competitionController.getCompetitionApplications);

// Routes de gestion
router.patch('/:id/status', competitionController.updateCompetitionStatus);
router.post('/close-expired', competitionController.closeExpiredCompetitions);
router.post('/:id/duplicate', competitionController.duplicateCompetition);

// Routes de statistiques et rapports
router.get('/:id/stats', competitionController.getCompetitionStats);
router.get('/:id/financials', competitionController.getCompetitionFinancials);
router.get('/summary/overview', competitionController.getCompetitionsSummary);

module.exports = router;