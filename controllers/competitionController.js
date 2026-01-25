const competitionService = require('../services/competitionService');

class CompetitionController {
  // GET /api/competitions - Récupérer tous les concours
  async getAllCompetitions(req, res) {
    try {
      const filters = {
        competition_university: req.query.university_id,
        competition_type: req.query.type,
        competition_status: req.query.status,
        upcoming: req.query.upcoming === 'true',
        active: req.query.active === 'true',
        ended: req.query.ended === 'true'
      };

      // Nettoyer les filtres undefined
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const competitions = await competitionService.getAllCompetitions(filters);
      
      res.json({
        success: true,
        data: competitions,
        count: competitions.length,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/competitions/:id - Récupérer un concours par ID
  async getCompetitionById(req, res) {
    try {
      const competition = await competitionService.getCompetitionById(req.params.id);
      
      if (!competition) {
        return res.status(404).json({
          success: false,
          error: 'Competition not found'
        });
      }

      res.json({
        success: true,
        data: competition
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/competitions - Créer un nouveau concours
  async createCompetition(req, res) {
    try {
      const competitionData = {
        competition_university: req.body.university_id,
        competition_name: req.body.name,
        competition_type: req.body.type,
        competition_opening_date: req.body.opening_date,
        competition_closing_date: req.body.closing_date,
        competition_application_fee: req.body.application_fee,
        competition_description: req.body.description,
        competition_status: req.body.status || 'open'
      };

      // Validation des données requises
      if (!competitionData.competition_university || !competitionData.competition_name || 
          !competitionData.competition_type || !competitionData.competition_opening_date || 
          !competitionData.competition_closing_date) {
        return res.status(400).json({
          success: false,
          error: 'university_id, name, type, opening_date, and closing_date are required'
        });
      }

      const competition = await competitionService.createCompetition(competitionData);
      
      res.status(201).json({
        success: true,
        message: 'Competition created successfully',
        data: competition
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // PUT /api/competitions/:id - Mettre à jour un concours
  async updateCompetition(req, res) {
    try {
      const competitionData = { ...req.body };
      delete competitionData.competition_id; // Empêcher la modification de l'ID

      const competition = await competitionService.updateCompetition(req.params.id, competitionData);
      
      res.json({
        success: true,
        message: 'Competition updated successfully',
        data: competition
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // DELETE /api/competitions/:id - Supprimer un concours
  async deleteCompetition(req, res) {
    try {
      await competitionService.deleteCompetition(req.params.id);
      
      res.json({
        success: true,
        message: 'Competition deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/competitions/university/:universityId - Récupérer les concours d'une université
  async getCompetitionsByUniversity(req, res) {
    try {
      const filters = {
        competition_type: req.query.type,
        competition_status: req.query.status,
        upcoming: req.query.upcoming === 'true',
        active: req.query.active === 'true'
      };

      const competitions = await competitionService.getCompetitionsByUniversity(req.params.universityId, filters);
      
      res.json({
        success: true,
        data: competitions,
        count: competitions.length,
        university_id: req.params.universityId,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/competitions/type/:type - Récupérer les concours par type
  async getCompetitionsByType(req, res) {
    try {
      const universityId = req.query.university_id;
      const competitions = await competitionService.getCompetitionsByType(req.params.type, universityId);
      
      res.json({
        success: true,
        data: competitions,
        count: competitions.length,
        type: req.params.type,
        filters: universityId ? { university_id: universityId } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // PATCH /api/competitions/:id/status - Mettre à jour le statut d'un concours
  async updateCompetitionStatus(req, res) {
    try {
      const { status } = req.body;
      
      if (!['open', 'closed', 'ongoing'].includes(status)) {
        return res.status(400).json({
          success: false,
          error: 'Status must be "open", "closed", or "ongoing"'
        });
      }

      const competition = await competitionService.updateCompetitionStatus(req.params.id, status);
      
      res.json({
        success: true,
        message: `Competition status updated to ${status}`,
        data: competition
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/competitions/:id/stats - Récupérer les statistiques d'un concours
  async getCompetitionStats(req, res) {
    try {
      const stats = await competitionService.getCompetitionStats(req.params.id);
      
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

  // GET /api/competitions/search/:term - Rechercher des concours
  async searchCompetitions(req, res) {
    try {
      const { term } = req.params;
      const universityId = req.query.university_id;
      
      if (!term || term.length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Search term must be at least 2 characters long'
        });
      }

      const competitions = await competitionService.searchCompetitions(term, universityId);
      
      res.json({
        success: true,
        data: competitions,
        count: competitions.length,
        searchTerm: term
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/competitions/upcoming/list - Récupérer les concours à venir
  async getUpcomingCompetitions(req, res) {
    try {
      const days = req.query.days ? parseInt(req.query.days) : 30;
      const competitions = await competitionService.getUpcomingCompetitions(days);
      
      res.json({
        success: true,
        data: competitions,
        count: competitions.length,
        days: days
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/competitions/active/list - Récupérer les concours actifs
  async getActiveCompetitions(req, res) {
    try {
      const competitions = await competitionService.getActiveCompetitions();
      
      res.json({
        success: true,
        data: competitions,
        count: competitions.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/competitions/:id/applications - Récupérer les candidatures d'un concours
  async getCompetitionApplications(req, res) {
    try {
      const filters = {
        application_status: req.query.status,
        order: req.query.order
      };

      const applications = await competitionService.getCompetitionApplications(req.params.id, filters);
      
      res.json({
        success: true,
        data: applications,
        count: applications.length,
        competition_id: req.params.id,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/competitions/close-expired - Fermer les concours expirés
  async closeExpiredCompetitions(req, res) {
    try {
      const result = await competitionService.closeExpiredCompetitions();
      
      res.json({
        success: true,
        message: `Closed ${result.closedCount} expired competitions`,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/competitions/:id/financials - Récupérer les informations financières d'un concours
  async getCompetitionFinancials(req, res) {
    try {
      const financials = await competitionService.getCompetitionFinancials(req.params.id);
      
      res.json({
        success: true,
        data: financials
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/competitions/:id/duplicate - Dupliquer un concours
  async duplicateCompetition(req, res) {
    try {
      const { opening_date, closing_date } = req.body;
      const newCompetition = await competitionService.duplicateCompetition(req.params.id, {
        opening_date,
        closing_date
      });
      
      res.json({
        success: true,
        message: 'Competition duplicated successfully',
        data: newCompetition
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/competitions/summary/overview - Récupérer le résumé des concours
  async getCompetitionsSummary(req, res) {
    try {
      const summary = await competitionService.getCompetitionsSummary();
      
      res.json({
        success: true,
        data: summary
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new CompetitionController();