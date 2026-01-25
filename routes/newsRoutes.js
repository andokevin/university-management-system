const express = require('express');
const newsController = require('../controllers/newsController');
const router = express.Router();

// Routes principales CRUD
router.get('/', newsController.getAllNews);
router.get('/:id', newsController.getNewsById);
router.post('/', newsController.createNews);
router.put('/:id', newsController.updateNews);
router.delete('/:id', newsController.deleteNews);

// Routes de recherche et consultation
router.get('/university/:universityId', newsController.getNewsByUniversity);
router.get('/type/:type', newsController.getNewsByType);
router.get('/search/:term', newsController.searchNews);
router.get('/recent/list', newsController.getRecentNews);
router.get('/featured/list', newsController.getFeaturedNews);
router.get('/date-range', newsController.getNewsByDateRange);

// Routes de gestion des statuts
router.patch('/:id/status', newsController.updateNewsStatus);
router.post('/:id/publish', newsController.publishNews);
router.post('/:id/unpublish', newsController.unpublishNews);
router.post('/bulk-update-status', newsController.bulkUpdateNewsStatus);

// Routes spécifiques par type
router.get('/events/upcoming', newsController.getUpcomingEvents);
router.get('/training-offers/list', newsController.getTrainingOffers);

// Routes de statistiques et analytics
router.get('/stats/overview', newsController.getNewsStats);
router.post('/:id/view', newsController.incrementViewCount);

module.exports = router;