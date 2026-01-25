const annualResultService = require('../services/annualResultService');

class AnnualResultController {
  // GET /api/annual-results - Récupérer tous les résultats annuels
  async getAllAnnualResults(req, res) {
    try {
      const filters = {
        academic_year: req.query.academic_year,
        board_decision: req.query.decision,
        honors: req.query.honors
      };

      // Nettoyer les filtres undefined
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const results = await annualResultService.getAllAnnualResults(filters);
      
      res.json({
        success: true,
        data: results,
        count: results.length,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/annual-results/:id - Récupérer un résultat annuel par ID
  async getAnnualResultById(req, res) {
    try {
      const result = await annualResultService.getAnnualResultById(req.params.id);
      
      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Annual result not found'
        });
      }

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/annual-results - Créer un nouveau résultat annuel
  async createAnnualResult(req, res) {
    try {
      const resultData = {
        registration_id: req.body.registration_id,
        academic_year: req.body.academic_year,
        annual_average: req.body.annual_average,
        annual_credits_earned: req.body.annual_credits_earned,
        board_decision: req.body.board_decision,
        honors: req.body.honors,
        annual_ranking: req.body.annual_ranking
      };

      const result = await annualResultService.createAnnualResult(resultData);
      
      res.status(201).json({
        success: true,
        message: 'Annual result created successfully',
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // PUT /api/annual-results/:id - Mettre à jour un résultat annuel
  async updateAnnualResult(req, res) {
    try {
      const resultData = { ...req.body };
      delete resultData.annual_result_id; // Empêcher la modification de l'ID

      const result = await annualResultService.updateAnnualResult(req.params.id, resultData);
      
      res.json({
        success: true,
        message: 'Annual result updated successfully',
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // DELETE /api/annual-results/:id - Supprimer un résultat annuel
  async deleteAnnualResult(req, res) {
    try {
      await annualResultService.deleteAnnualResult(req.params.id);
      
      res.json({
        success: true,
        message: 'Annual result deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/annual-results/registration/:registrationId - Récupérer les résultats par inscription
  async getAnnualResultsByRegistration(req, res) {
    try {
      const results = await annualResultService.getAnnualResultsByRegistration(req.params.registrationId);
      
      res.json({
        success: true,
        data: results,
        count: results.length,
        registration_id: req.params.registrationId
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/annual-results/student/:studentId - Récupérer les résultats par étudiant
  async getAnnualResultsByStudent(req, res) {
    try {
      const results = await annualResultService.getAnnualResultsByStudent(req.params.studentId);
      
      res.json({
        success: true,
        data: results,
        count: results.length,
        student_id: req.params.studentId
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/annual-results/year/:academicYear - Récupérer les résultats par année académique
  async getAnnualResultsByAcademicYear(req, res) {
    try {
      const universityId = req.query.university_id;
      const results = await annualResultService.getAnnualResultsByAcademicYear(
        req.params.academicYear, 
        universityId
      );
      
      res.json({
        success: true,
        data: results,
        count: results.length,
        academic_year: req.params.academicYear,
        filters: universityId ? { university_id: universityId } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/annual-results/calculate - Calculer un résultat annuel
  async calculateAnnualResult(req, res) {
    try {
      const { registration_id, academic_year } = req.body;
      
      if (!registration_id || !academic_year) {
        return res.status(400).json({
          success: false,
          error: 'registration_id and academic_year are required'
        });
      }

      const calculatedResult = await annualResultService.calculateAnnualResult(registration_id, academic_year);
      
      res.json({
        success: true,
        data: calculatedResult,
        message: 'Annual result calculated successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/annual-results/generate - Générer ou mettre à jour un résultat annuel
  async createOrUpdateAnnualResult(req, res) {
    try {
      const { registration_id, academic_year } = req.body;
      
      if (!registration_id || !academic_year) {
        return res.status(400).json({
          success: false,
          error: 'registration_id and academic_year are required'
        });
      }

      const result = await annualResultService.createOrUpdateAnnualResult(registration_id, academic_year);
      
      res.json({
        success: true,
        message: 'Annual result generated successfully',
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/annual-results/ranking/:academicYear - Récupérer le classement annuel
  async getClassRanking(req, res) {
    try {
      const specializationId = req.query.specialization_id;
      const rankedResults = await annualResultService.getClassRanking(
        req.params.academicYear, 
        specializationId
      );
      
      res.json({
        success: true,
        data: rankedResults,
        count: rankedResults.length,
        academic_year: req.params.academicYear,
        filters: specializationId ? { specialization_id: specializationId } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/annual-results/ranking/:academicYear/update - Mettre à jour le classement
  async updateClassRanking(req, res) {
    try {
      const specializationId = req.query.specialization_id;
      const rankedResults = await annualResultService.updateClassRanking(
        req.params.academicYear, 
        specializationId
      );
      
      res.json({
        success: true,
        message: 'Class ranking updated successfully',
        data: rankedResults,
        count: rankedResults.length
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/annual-results/stats/:academicYear - Récupérer les statistiques annuelles
  async getAnnualStats(req, res) {
    try {
      const universityId = req.query.university_id;
      const stats = await annualResultService.getAnnualStats(req.params.academicYear, universityId);
      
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

  // GET /api/annual-results/student/:studentId/summary - Récupérer le résumé des résultats d'un étudiant
  async getStudentAnnualSummary(req, res) {
    try {
      const results = await annualResultService.getAnnualResultsByStudent(req.params.studentId);
      
      const summary = {
        student_id: req.params.studentId,
        total_years: results.length,
        best_average: Math.max(...results.map(r => r.annual_average || 0)),
        worst_average: Math.min(...results.map(r => r.annual_average || 0)),
        total_credits: results.reduce((sum, r) => sum + (r.annual_credits_earned || 0), 0),
        honors_distribution: results.reduce((acc, r) => {
          acc[r.honors] = (acc[r.honors] || 0) + 1;
          return acc;
        }, {}),
        decisions_distribution: results.reduce((acc, r) => {
          acc[r.board_decision] = (acc[r.board_decision] || 0) + 1;
          return acc;
        }, {}),
        results_by_year: results.map(r => ({
          academic_year: r.academic_year,
          average: r.annual_average,
          credits: r.annual_credits_earned,
          decision: r.board_decision,
          honors: r.honors,
          ranking: r.annual_ranking
        }))
      };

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

module.exports = new AnnualResultController();