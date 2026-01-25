const express = require('express');
const staffController = require('../controllers/staffController');
const router = express.Router();

// Routes spécifiques (avant les routes avec :id)
router.get('/university/:universityId', staffController.getStaffByUniversity);
router.get('/position/:position', staffController.getStaffByPosition);

// Routes principales CRUD
router.get('/', staffController.getAllStaff);
router.get('/:id', staffController.getStaffById);
router.post('/', staffController.createStaff);
router.put('/:id', staffController.updateStaff);
router.delete('/:id', staffController.deleteStaff);

module.exports = router;
