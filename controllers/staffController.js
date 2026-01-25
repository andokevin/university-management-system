const staffService = require('../services/staffService');

class StaffController {
  // GET /api/staff - Récupérer tous les membres du personnel
  async getAllStaff(req, res) {
    try {
      const filters = {
        staff_university_id: req.query.university_id,
        staff_position: req.query.position
      };

      // Nettoyer les filtres undefined
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const staff = await staffService.getAllStaff(filters);
      res.json({
        success: true,
        data: staff,
        count: staff.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/staff/:id - Récupérer un membre du personnel par ID
  async getStaffById(req, res) {
    try {
      const staff = await staffService.getStaffById(req.params.id);
      
      if (!staff) {
        return res.status(404).json({
          success: false,
          error: 'Staff not found'
        });
      }

      res.json({
        success: true,
        data: staff
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/staff - Créer un nouveau membre du personnel
  async createStaff(req, res) {
    try {
      const staffData = {
        staff_person_id: req.body.staff_person_id,
        staff_position: req.body.staff_position,
        staff_university_id: req.body.staff_university_id
      };

      const staff = await staffService.createStaff(staffData);
      
      res.status(201).json({
        success: true,
        message: 'Staff created successfully',
        data: staff
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // PUT /api/staff/:id - Mettre à jour un membre du personnel
  async updateStaff(req, res) {
    try {
      const staffData = { ...req.body };
      delete staffData.staff_id; // Empêcher la modification de l'ID

      const staff = await staffService.updateStaff(req.params.id, staffData);
      
      res.json({
        success: true,
        message: 'Staff updated successfully',
        data: staff
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // DELETE /api/staff/:id - Supprimer un membre du personnel
  async deleteStaff(req, res) {
    try {
      await staffService.deleteStaff(req.params.id);
      
      res.json({
        success: true,
        message: 'Staff deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/staff/university/:universityId - Récupérer le personnel par université
  async getStaffByUniversity(req, res) {
    try {
      const staff = await staffService.getStaffByUniversity(req.params.universityId);
      
      res.json({
        success: true,
        data: staff,
        count: staff.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/staff/position/:position - Récupérer le personnel par position
  async getStaffByPosition(req, res) {
    try {
      const staff = await staffService.getStaffByPosition(req.params.position);
      
      res.json({
        success: true,
        data: staff,
        count: staff.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new StaffController();
