const express = require('express');
const router = express.Router();
const teachingUnitController = require('../controllers/teachingUnit.controller');

// Middleware de validation
const validateTeachingUnit = (req, res, next) => {
  const { unit_semester, unit_code, unit_name } = req.body;
  
  if (req.method === 'POST' || req.method === 'PUT') {
    if (!unit_semester || !unit_code || !unit_name) {
      return res.status(400).json({
        success: false,
        message: 'Le semestre, le code et le nom de l\'unité sont requis'
      });
    }
  }
  
  next();
};

// Routes CRUD de base
router.post('/', validateTeachingUnit, teachingUnitController.createTeachingUnit);
router.get('/', teachingUnitController.getAllTeachingUnits);
router.get('/:id', teachingUnitController.getTeachingUnitById);
router.put('/:id', validateTeachingUnit, teachingUnitController.updateTeachingUnit);
router.delete('/:id', teachingUnitController.deleteTeachingUnit);

// Routes spécifiques
router.get('/semester/:semesterId', teachingUnitController.getTeachingUnitsBySemester);
router.get('/type/:type', teachingUnitController.getTeachingUnitsByType);
router.get('/with-courses/all', teachingUnitController.getTeachingUnitsWithCourses);

// Routes pour les opérations avancées
router.get('/:id/calculate-credits', teachingUnitController.calculateUnitCredits);
router.get('/search/units', teachingUnitController.searchTeachingUnits);
router.get('/stats/teaching-units', teachingUnitController.getTeachingUnitStats);
router.get('/check-code/:code', teachingUnitController.checkUnitCodeExists);

module.exports = router;