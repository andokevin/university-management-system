const express = require('express');
const teacherUniversityController = require('../controllers/teacherUniversityController');
const router = express.Router();

router.get('/teacher/:teacherId', teacherUniversityController.getTeacherUniversitiesByTeacher);
router.get('/university/:universityId', teacherUniversityController.getTeacherUniversitiesByUniversity);
router.get('/role/:role', teacherUniversityController.getTeacherUniversitiesByRole);

router.get('/', teacherUniversityController.getAllTeacherUniversities);
router.get('/:id', teacherUniversityController.getTeacherUniversityById);
router.post('/', teacherUniversityController.createTeacherUniversity);
router.put('/:id', teacherUniversityController.updateTeacherUniversity);
router.delete('/:id', teacherUniversityController.deleteTeacherUniversity);

module.exports = router;
