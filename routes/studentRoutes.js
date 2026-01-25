const express = require('express');
const studentController = require('../controllers/studentController');
const router = express.Router();

// Routes principales CRUD
router.get('/', studentController.getAllStudents);
router.get('/:id', studentController.getStudentById);
router.post('/', studentController.createStudent);
router.put('/:id', studentController.updateStudent);
router.delete('/:id', studentController.deleteStudent);

// Routes spécifiques
router.get('/number/:number', studentController.getStudentByNumber);
router.get('/university/:universityId', studentController.getStudentsByUniversity);
router.patch('/:id/status', studentController.updateStudentStatus);
router.get('/stats/overview', studentController.getStudentStats);
router.get('/search/:term', studentController.searchStudents);
router.get('/:id/academic-history', studentController.getStudentAcademicHistory);
router.post('/:id/transfer', studentController.transferStudent);
router.get('/:id/current-registration', studentController.getStudentCurrentRegistration);
router.post('/:id/graduate', studentController.graduateStudent);
router.get('/status/:status', studentController.getStudentsByStatus);

module.exports = router;