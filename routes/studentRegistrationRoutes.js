const express = require('express');
const router = express.Router();
const studentRegistrationController = require('../controllers/studentRegistration.controller');

// Middleware de validation
const validateStudentRegistration = (req, res, next) => {
  const { student_id, specialization_id, academic_year, level, registration_date } = req.body;
  
  if (req.method === 'POST') {
    if (!student_id || !specialization_id || !academic_year || !level || !registration_date) {
      return res.status(400).json({
        success: false,
        message: 'L\'étudiant, la spécialisation, l\'année académique, le niveau et la date d\'inscription sont requis'
      });
    }
  }
  
  next();
};

// Routes CRUD de base
router.post('/', validateStudentRegistration, studentRegistrationController.createStudentRegistration);
router.get('/', studentRegistrationController.getAllStudentRegistrations);
router.get('/:id', studentRegistrationController.getStudentRegistrationById);
router.put('/:id', studentRegistrationController.updateStudentRegistration);
router.delete('/:id', studentRegistrationController.deleteStudentRegistration);

// Routes spécifiques
router.get('/student/:studentId', studentRegistrationController.getStudentRegistrationsByStudent);
router.get('/student/:studentId/current', studentRegistrationController.getCurrentStudentRegistration);
router.get('/specialization/:specializationId', studentRegistrationController.getStudentRegistrationsBySpecialization);
router.get('/academic-year/:academicYear', studentRegistrationController.getStudentRegistrationsByAcademicYear);

// Routes pour les mises à jour spécifiques
router.patch('/:id/academic-progress', studentRegistrationController.updateAcademicProgress);
router.patch('/:id/status', studentRegistrationController.updateRegistrationStatus);
router.patch('/:id/board-decision', studentRegistrationController.updateBoardDecision);

// Routes pour les statistiques et actions groupées
router.get('/stats/registration-stats', studentRegistrationController.getRegistrationStats);
router.post('/actions/promote', studentRegistrationController.promoteStudents);

module.exports = router;