const express = require('express');
const router = express.Router();
const establishmentController = require('../controllers/establishmentController');

// Routes pour les établissements
router.post('/', establishmentController.createEstablishment);
router.get('/', establishmentController.getAllEstablishments);
router.get('/:id', establishmentController.getEstablishmentById);
router.get('/code/:code', establishmentController.getEstablishmentByCode);
router.put('/:id', establishmentController.updateEstablishment);
router.delete('/:id', establishmentController.deleteEstablishment);
router.get('/university/:universityId', establishmentController.getEstablishmentsByUniversity);
router.get('/type/:type', establishmentController.getEstablishmentsByType);

module.exports = router;