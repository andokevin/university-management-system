const universityService = require('../services/universityService');

class UniversityController {
  // GET /api/universities - Récupérer toutes les universités
  async getAllUniversities(req, res) {
    try {
      const filters = {
        university_status: req.query.status,
        university_city: req.query.city
      };

      // Nettoyer les filtres undefined
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const universities = await universityService.getAllUniversities(filters);
      
      res.json({
        success: true,
        data: universities,
        count: universities.length,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/universities/:id - Récupérer une université par ID
  async getUniversityById(req, res) {
    try {
      const university = await universityService.getUniversityById(req.params.id);
      
      if (!university) {
        return res.status(404).json({
          success: false,
          error: 'University not found'
        });
      }

      res.json({
        success: true,
        data: university
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/universities - Créer une nouvelle université
  async createUniversity(req, res) {
    try {
      const universityData = {
        university_code: req.body.university_code,
        university_name: req.body.university_name,
        university_address: req.body.university_address,
        university_city: req.body.university_city,
        university_phone: req.body.university_phone,
        university_email: req.body.university_email,
        university_establishment_date: req.body.university_establishment_date,
        university_status: req.body.university_status || 'pending'
      };

      const university = await universityService.createUniversity(universityData);
      
      res.status(201).json({
        success: true,
        message: 'University created successfully',
        data: university
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // PUT /api/universities/:id - Mettre à jour une université
  async updateUniversity(req, res) {
    try {
      const universityData = { ...req.body };
      delete universityData.university_id; // Empêcher la modification de l'ID

      const university = await universityService.updateUniversity(req.params.id, universityData);
      
      res.json({
        success: true,
        message: 'University updated successfully',
        data: university
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // DELETE /api/universities/:id - Supprimer une université
  async deleteUniversity(req, res) {
    try {
      await universityService.deleteUniversity(req.params.id);
      
      res.json({
        success: true,
        message: 'University deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/universities/code/:code - Récupérer une université par code
  async getUniversityByCode(req, res) {
    try {
      const university = await universityService.getUniversityByCode(req.params.code);
      
      if (!university) {
        return res.status(404).json({
          success: false,
          error: 'University not found'
        });
      }

      res.json({
        success: true,
        data: university
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/universities/city/:city - Récupérer les universités par ville
  async getUniversitiesByCity(req, res) {
    try {
      const universities = await universityService.getUniversitiesByCity(req.params.city);
      
      res.json({
        success: true,
        data: universities,
        count: universities.length,
        city: req.params.city
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // PATCH /api/universities/:id/status - Mettre à jour le statut d'une université
  async updateUniversityStatus(req, res) {
    try {
      const { status } = req.body;
      
      if (!['active', 'inactive', 'pending'].includes(status)) {
        return res.status(400).json({
          success: false,
          error: 'Status must be "active", "inactive", or "pending"'
        });
      }

      const university = await universityService.updateUniversityStatus(req.params.id, status);
      
      res.json({
        success: true,
        message: `University status updated to ${status}`,
        data: university
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/universities/:id/stats - Récupérer les statistiques d'une université
  async getUniversityStats(req, res) {
    try {
      const stats = await universityService.getUniversityStats(req.params.id);
      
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

  // GET /api/universities/stats/national - Récupérer les statistiques nationales
  async getNationalStats(req, res) {
    try {
      const stats = await universityService.getNationalStats();
      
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

  // GET /api/universities/search/:term - Rechercher des universités
  async searchUniversities(req, res) {
    try {
      const { term } = req.params;
      
      if (!term || term.length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Search term must be at least 2 characters long'
        });
      }

      const universities = await universityService.searchUniversities(term);
      
      res.json({
        success: true,
        data: universities,
        count: universities.length,
        searchTerm: term
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/universities/:id/programs - Récupérer les programmes d'une université
  async getUniversityPrograms(req, res) {
    try {
      const programs = await universityService.getUniversityPrograms(req.params.id);
      
      res.json({
        success: true,
        data: programs,
        count: programs.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/universities/:id/activate - Activer une université
  async activateUniversity(req, res) {
    try {
      const university = await universityService.activateUniversity(req.params.id);
      
      res.json({
        success: true,
        message: 'University activated successfully',
        data: university
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/universities/:id/prospectives - Récupérer les utilisateurs d'une université
  async getUniversityProspectives(req, res) {
    try {
      const role = req.query.role;
      const prospectives = await universityService.getUniversityProspectivesByRole(req.params.id, role);
      
      res.json({
        success: true,
        data: prospectives,
        count: prospectives.length,
        role: role || 'all'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/universities/prospective/:prospectiveId - Récupérer l'université d'un utilisateur
  async getUniversityIdByProspectiveId(req, res) {
    try {
      const universityId = await universityService.getUniversityIdByProspectiveId(req.params.prospectiveId);
      
      if (!universityId) {
        return res.status(404).json({
          success: false,
          error: 'University not found for this prospective'
        });
      }

      res.json({
        success: true,
        data: universityId
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new UniversityController();