const express = require('express');
const router = express.Router();
const studentCardController = require('../controllers/studentCard.controller');

// Middleware de validation
const validateStudentCard = (req, res, next) => {
  const { card_student, card_issue_date, card_expiration_date } = req.body;
  
  if (req.method === 'POST') {
    if (!card_student || !card_issue_date || !card_expiration_date) {
      return res.status(400).json({
        success: false,
        message: 'L\'étudiant, la date d\'émission et la date d\'expiration sont requis'
      });
    }
  }
  
  next();
};

// Routes CRUD de base
router.post('/', validateStudentCard, studentCardController.createStudentCard);
router.get('/', studentCardController.getAllStudentCards);
router.get('/:id', studentCardController.getStudentCardById);
router.put('/:id', studentCardController.updateStudentCard);
router.delete('/:id', studentCardController.deleteStudentCard);

// Routes spécifiques
router.get('/student/:studentId', studentCardController.getStudentCardsByStudent);
router.get('/student/:studentId/active', studentCardController.getActiveStudentCard);
router.patch('/:id/status', studentCardController.updateCardStatus);
router.post('/:id/renew', studentCardController.renewStudentCard);
router.get('/:id/expiration', studentCardController.checkCardExpiration);
router.get('/alerts/expiring', studentCardController.getExpiringCards);

module.exports = router;