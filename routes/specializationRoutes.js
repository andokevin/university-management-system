const express = require('express');
const router = express.Router();
const specializationController = require('../controllers/specializationController');

// Middleware de validation (optionnel)
const validateSpecialization = (req, res, next) => {
  const { specialization_code, specialization_name, specialization_program } = req.body;
  
  if (req.method === 'POST' || req.method === 'PUT') {
    if (!specialization_code || !specialization_name || !specialization_program) {
      return res.status(400).json({
        success: false,
        message: 'Le code, le nom et le programme sont requis'
      });
    }
  }
  
  next();
};

// Routes CRUD
router.post('/', validateSpecialization, specializationController.createSpecialization);
router.get('/', specializationController.getAllSpecializations);
router.get('/:id', specializationController.getSpecializationById);
router.put('/:id', validateSpecialization, specializationController.updateSpecialization);
router.delete('/:id', specializationController.deleteSpecialization);

// Routes spécifiques
router.get('/program/:programId', specializationController.getSpecializationsByProgram);

module.exports = router;