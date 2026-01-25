const prospectiveService = require('../services/prospectiveService');
const universityService = require('../services/universityService');
const personService = require('../services/personService');
const { Op } = require('sequelize');

class ProspectiveController {
  // GET /api/prospectives - Récupérer tous les utilisateurs
  async getAllProspectives(req, res) {
    try {
      const filters = {
        prospective_university: req.query.university_id,
        prospective_role: req.query.role,
        prospective_status: req.query.status
      };

      // Nettoyer les filtres undefined
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const prospectives = await prospectiveService.getAllProspectives(filters);
      res.json({
        success: true,
        data: prospectives,
        count: prospectives.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/prospectives/:id - Récupérer un utilisateur par ID
  async getProspectiveById(req, res) {
    try {
      const prospective = await prospectiveService.getProspectiveById(req.params.id);
      
      if (!prospective) {
        return res.status(404).json({
          success: false,
          error: 'Prospective not found'
        });
      }

      res.json({
        success: true,
        data: prospective
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/prospectives - Créer un nouvel utilisateur
  async createProspective(req, res) {
    try {
      const personData = {
        person_type: req.body,
        person_first_name: req.body.prospective_first_name,
        person_last_name: req.body.prospective_last_name,
        person_birth_date: req.body.prospective_birth_date,
        person_birth_place: req.body.prospective_birth_place,
        person_nationality: req.body.prospective_nationality,
        person_address: req.body.prospective_address,
        person_phone: req.body.prospective_phone,
        person_email: req.body.prospective_email,
        person_gender: req.body.prospective_gender
      };

      const person = await personService.createPerson(personData);
      const prospectiveData = {
        prospective_university_id: req.body.prospective_university_id,
        prospective_professional_email: req.body.prospective_email,
        prospective_prospective_work_phonephone: req.body.prospective_phone,
        prospective_person_id: person.person_id,
        prospective_role: req.body.prospective_role,
        prospective_hire_date: req.body.prospective_hire_date,
        prospective_status: req.body.prospective_status || 'active'
      };

      const prospective = await prospectiveService.createProspective(prospectiveData);
      
      res.status(201).json({
        success: true,
        message: 'Prospective created successfully',
        data: prospective
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // PUT /api/prospectives/:id - Mettre à jour un utilisateur
  async updateProspective(req, res) {
    try {
      const prospectiveData = { ...req.body };
      delete prospectiveData.prospective_id; // Empêcher la modification de l'ID

      const prospective = await prospectiveService.updateProspective(req.params.id, prospectiveData);
      
      res.json({
        success: true,
        message: 'Prospective updated successfully',
        data: prospective
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // DELETE /api/prospectives/:id - Supprimer un utilisateur
  async deleteProspective(req, res) {
    try {
      await prospectiveService.deleteProspective(req.params.id);
      
      res.json({
        success: true,
        message: 'Prospective deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/prospectives/email/:email - Récupérer un utilisateur par email
  async getProspectiveByEmail(req, res) {
    try {
      const prospective = await prospectiveService.getProspectiveByEmail(req.params.email);
      
      if (!prospective) {
        return res.status(404).json({
          success: false,
          error: 'Prospective not found'
        });
      }

      res.json({
        success: true,
        data: prospective
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/prospectives/role/:role - Récupérer les utilisateurs par rôle
  async getProspectivesByRole(req, res) {
    try {
      const universityId = req.query.university_id;
      const prospectives = await prospectiveService.getProspectivesByRole(req.params.role, universityId);
      
      res.json({
        success: true,
        data: prospectives,
        count: prospectives.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/prospectives/teachers/courses - Récupérer les enseignants avec leurs cours
  async getTeachersWithCourses(req, res) {
    try {
      const universityId = req.query.university_id;
      const teachers = await prospectiveService.getTeachersWithCourses(universityId);
      
      res.json({
        success: true,
        data: teachers,
        count: teachers.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // PATCH /api/prospectives/:id/status - Mettre à jour le statut d'un utilisateur
  async updateProspectiveStatus(req, res) {
    try {
      const { status } = req.body;
      
      if (!['active', 'inactive'].includes(status)) {
        return res.status(400).json({
          success: false,
          error: 'Status must be either "active" or "inactive"'
        });
      }

      const prospective = await prospectiveService.updateProspectiveStatus(req.params.id, status);
      
      res.json({
        success: true,
        message: `Prospective status updated to ${status}`,
        data: prospective
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/prospectives/stats - Récupérer les statistiques des utilisateurs
  async getProspectiveStats(req, res) {
    try {
      const universityId = req.query.university_id;
      const stats = await prospectiveService.getProspectiveStats(universityId);
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/prospectives/search/:term - Rechercher des utilisateurs
  async searchProspectives(req, res) {
    try {
      const { term } = req.params;
      const universityId = req.query.university_id;
      
      if (!term || term.length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Search term must be at least 2 characters long'
        });
      }

      const prospectives = await prospectiveService.searchProspectives(term, universityId);
      
      res.json({
        success: true,
        data: prospectives,
        count: prospectives.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/prospectives/:id/reassign-courses - Réassigner les cours d'un enseignant
  async reassignProspectiveCourses(req, res) {
    try {
      const { new_teacher_id } = req.body;
      
      if (!new_teacher_id) {
        return res.status(400).json({
          success: false,
          error: 'New teacher ID is required'
        });
      }

      const result = await prospectiveService.reassignProspectiveCourses(req.params.id, new_teacher_id);
      
      res.json({
        success: true,
        message: `Successfully reassigned ${result.reassignedCourses} courses`,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new ProspectiveController();