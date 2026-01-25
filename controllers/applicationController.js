const applicationService = require('../services/applicationService');

class ApplicationController {
  // GET /api/applications - Récupérer toutes les candidatures
  async getAllApplications(req, res) {
    try {
      const filters = {
        application_status: req.query.status,
        application_competition: req.query.competition_id,
        application_prospective: req.query.prospective_id,
        start_date: req.query.start_date,
        end_date: req.query.end_date
      };

      // Nettoyer les filtres undefined
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const applications = await applicationService.getAllApplications(filters);
      
      res.json({
        success: true,
        data: applications,
        count: applications.length,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/applications/:id - Récupérer une candidature par ID
  async getApplicationById(req, res) {
    try {
      const application = await applicationService.getApplicationById(req.params.id);
      
      if (!application) {
        return res.status(404).json({
          success: false,
          error: 'Application not found'
        });
      }

      res.json({
        success: true,
        data: application
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/applications - Créer une nouvelle candidature
  async createApplication(req, res) {
    try {
      const applicationData = {
        application_prospective: req.body.prospective_id,
        application_competition: req.body.competition_id,
        application_file: req.body.application_file
      };

      // Validation des données requises
      if (!applicationData.application_prospective || !applicationData.application_competition) {
        return res.status(400).json({
          success: false,
          error: 'prospective_id and competition_id are required'
        });
      }

      const application = await applicationService.createApplication(applicationData);
      
      res.status(201).json({
        success: true,
        message: 'Application created successfully',
        data: application
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // PUT /api/applications/:id - Mettre à jour une candidature
  async updateApplication(req, res) {
    try {
      const applicationData = { ...req.body };
      delete applicationData.application_id; // Empêcher la modification de l'ID

      const application = await applicationService.updateApplication(req.params.id, applicationData);
      
      res.json({
        success: true,
        message: 'Application updated successfully',
        data: application
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // DELETE /api/applications/:id - Supprimer une candidature
  async deleteApplication(req, res) {
    try {
      await applicationService.deleteApplication(req.params.id);
      
      res.json({
        success: true,
        message: 'Application deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // PATCH /api/applications/:id/status - Mettre à jour le statut d'une candidature
  async updateApplicationStatus(req, res) {
    try {
      const { status } = req.body;
      
      const application = await applicationService.updateApplicationStatus(req.params.id, status);
      
      res.json({
        success: true,
        message: `Application status updated to ${status}`,
        data: application
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/applications/:id/validate - Valider une candidature
  async validateApplication(req, res) {
    try {
      const application = await applicationService.validateApplication(req.params.id);
      
      res.json({
        success: true,
        message: 'Application validated successfully',
        data: application
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/applications/:id/reject - Rejeter une candidature
  async rejectApplication(req, res) {
    try {
      const { reason } = req.body;
      const application = await applicationService.rejectApplication(req.params.id, reason);
      
      res.json({
        success: true,
        message: 'Application rejected successfully',
        data: application
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/applications/:id/select - Sélectionner une candidature
  async selectApplication(req, res) {
    try {
      const application = await applicationService.selectApplication(req.params.id);
      
      res.json({
        success: true,
        message: 'Application selected successfully',
        data: application
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/applications/prospective/:prospectiveId - Récupérer les candidatures d'un candidat
  async getApplicationsByprospective(req, res) {
    try {
      const applications = await applicationService.getApplicationsByprospective(req.params.prospectiveId);
      
      res.json({
        success: true,
        data: applications,
        count: applications.length,
        prospective_id: req.params.prospectiveId
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/applications/competition/:competitionId - Récupérer les candidatures d'un concours
  async getApplicationsByCompetition(req, res) {
    try {
      const filters = {
        application_status: req.query.status
      };

      const applications = await applicationService.getApplicationsByCompetition(
        req.params.competitionId, 
        filters
      );
      
      res.json({
        success: true,
        data: applications,
        count: applications.length,
        competition_id: req.params.competitionId,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/applications/status/:status - Récupérer les candidatures par statut
  async getApplicationsByStatus(req, res) {
    try {
      const competitionId = req.query.competition_id;
      const applications = await applicationService.getApplicationsByStatus(
        req.params.status, 
        competitionId
      );
      
      res.json({
        success: true,
        data: applications,
        count: applications.length,
        status: req.params.status,
        filters: competitionId ? { competition_id: competitionId } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/applications/stats/overview - Récupérer les statistiques des candidatures
  async getApplicationStats(req, res) {
    try {
      const competitionId = req.query.competition_id;
      const stats = await applicationService.getApplicationStats(competitionId);
      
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

  // GET /api/applications/search/:term - Rechercher des candidatures
  async searchApplications(req, res) {
    try {
      const { term } = req.params;
      const competitionId = req.query.competition_id;
      
      if (!term || term.length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Search term must be at least 2 characters long'
        });
      }

      const applications = await applicationService.searchApplications(term, competitionId);
      
      res.json({
        success: true,
        data: applications,
        count: applications.length,
        searchTerm: term
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/applications/pending/count - Récupérer le nombre de candidatures en attente
  async getPendingApplicationsCount(req, res) {
    try {
      const competitionId = req.query.competition_id;
      const count = await applicationService.getPendingApplicationsCount(competitionId);
      
      res.json({
        success: true,
        data: { count },
        competition_id: competitionId || 'all'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/applications/bulk-update - Mettre à jour le statut de plusieurs candidatures
  async bulkUpdateApplicationStatus(req, res) {
    try {
      const { application_ids, status } = req.body;
      
      if (!application_ids || !Array.isArray(application_ids) || application_ids.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'application_ids array is required and must not be empty'
        });
      }

      if (!status) {
        return res.status(400).json({
          success: false,
          error: 'status is required'
        });
      }

      const result = await applicationService.bulkUpdateApplicationStatus(application_ids, status);
      
      res.json({
        success: true,
        message: `Successfully updated ${result.updatedCount} applications to ${status}`,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/applications/expired/list - Récupérer les candidatures avec concours expirés
  async getApplicationsWithExpiredCompetitions(req, res) {
    try {
      const applications = await applicationService.getApplicationsWithExpiredCompetitions();
      
      res.json({
        success: true,
        data: applications,
        count: applications.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/applications/auto-reject-expired - Rejeter automatiquement les candidatures expirées
  async autoRejectExpiredApplications(req, res) {
    try {
      const result = await applicationService.autoRejectExpiredApplications();
      
      res.json({
        success: true,
        message: `Automatically rejected ${result.rejectedCount} expired applications`,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/applications/:id/timeline - Récupérer le timeline d'une candidature
  async getApplicationTimeline(req, res) {
    try {
      const timeline = await applicationService.getApplicationTimeline(req.params.id);
      
      res.json({
        success: true,
        data: timeline
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new ApplicationController();