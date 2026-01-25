const semesterResultService = require('../services/semesterResultService');

class SemesterResultController {
  // GET /api/semester-results - Récupérer tous les résultats de semestre
  async getAllSemesterResults(req, res) {
    try {
      const filters = {
        registration_id: req.query.registration_id,
        semester_id: req.query.semester_id,
        semester_decision: req.query.decision,
        min_average: req.query.min_average,
        max_average: req.query.max_average
      };

      // Nettoyer les filtres undefined
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const results = await semesterResultService.getAllSemesterResults(filters);
      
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

  // GET /api/semester-results/:id - Récupérer un résultat de semestre par ID
  async getSemesterResultById(req, res) {
    try {
      const result = await semesterResultService.getSemesterResultById(req.params.id);
      
      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Semester result not found'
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

  // POST /api/semester-results - Créer un nouveau résultat de semestre
  async createSemesterResult(req, res) {
    try {
      const resultData = {
        registration_id: req.body.registration_id,
        semester_id: req.body.semester_id,
        semester_average: req.body.average,
        semester_credits_earned: req.body.credits_earned,
        semester_decision: req.body.decision,
        semester_ranking: req.body.ranking
      };

      // Validation des données requises
      if (!resultData.registration_id || !resultData.semester_id) {
        return res.status(400).json({
          success: false,
          error: 'registration_id and semester_id are required'
        });
      }

      const result = await semesterResultService.createSemesterResult(resultData);
      
      res.status(201).json({
        success: true,
        message: 'Semester result created successfully',
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // PUT /api/semester-results/:id - Mettre à jour un résultat de semestre
  async updateSemesterResult(req, res) {
    try {
      const resultData = { ...req.body };
      delete resultData.semester_result_id; // Empêcher la modification de l'ID

      const result = await semesterResultService.updateSemesterResult(req.params.id, resultData);
      
      res.json({
        success: true,
        message: 'Semester result updated successfully',
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // DELETE /api/semester-results/:id - Supprimer un résultat de semestre
  async deleteSemesterResult(req, res) {
    try {
      await semesterResultService.deleteSemesterResult(req.params.id);
      
      res.json({
        success: true,
        message: 'Semester result deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/semester-results/registration/:registrationId - Récupérer les résultats d'une inscription
  async getSemesterResultsByRegistration(req, res) {
    try {
      const results = await semesterResultService.getSemesterResultsByRegistration(req.params.registrationId);
      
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

  // GET /api/semester-results/semester/:semesterId - Récupérer les résultats d'un semestre
  async getSemesterResultsBySemester(req, res) {
    try {
      const filters = {
        semester_decision: req.query.decision,
        min_average: req.query.min_average,
        max_average: req.query.max_average
      };

      const results = await semesterResultService.getSemesterResultsBySemester(req.params.semesterId, filters);
      
      res.json({
        success: true,
        data: results,
        count: results.length,
        semester_id: req.params.semesterId,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/semester-results/student/:studentId - Récupérer les résultats d'un étudiant
  async getSemesterResultsByStudent(req, res) {
    try {
      const academicYear = req.query.academic_year;
      const results = await semesterResultService.getSemesterResultsByStudent(req.params.studentId, academicYear);
      
      res.json({
        success: true,
        data: results,
        count: results.length,
        student_id: req.params.studentId,
        filters: academicYear ? { academic_year: academicYear } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/semester-results/calculate - Calculer un résultat de semestre
  async calculateSemesterResult(req, res) {
    try {
      const { registration_id, semester_id } = req.body;
      
      if (!registration_id || !semester_id) {
        return res.status(400).json({
          success: false,
          error: 'registration_id and semester_id are required'
        });
      }

      const calculatedResult = await semesterResultService.calculateSemesterResult(registration_id, semester_id);
      
      res.json({
        success: true,
        data: calculatedResult,
        message: 'Semester result calculated successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/semester-results/generate - Générer ou mettre à jour un résultat de semestre
  async createOrUpdateSemesterResult(req, res) {
    try {
      const { registration_id, semester_id } = req.body;
      
      if (!registration_id || !semester_id) {
        return res.status(400).json({
          success: false,
          error: 'registration_id and semester_id are required'
        });
      }

      const result = await semesterResultService.createOrUpdateSemesterResult(registration_id, semester_id);
      
      res.json({
        success: true,
        message: 'Semester result generated successfully',
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/semester-results/semester/:semesterId/update-ranking - Mettre à jour le classement du semestre
  async updateSemesterRanking(req, res) {
    try {
      const rankedResults = await semesterResultService.updateSemesterRanking(req.params.semesterId);
      
      res.json({
        success: true,
        message: 'Semester ranking updated successfully',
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

  // GET /api/semester-results/semester/:semesterId/stats - Récupérer les statistiques d'un semestre
  async getSemesterResultStats(req, res) {
    try {
      const stats = await semesterResultService.getSemesterResultStats(req.params.semesterId);
      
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

  // GET /api/semester-results/search/:term - Rechercher des résultats de semestre
  async searchSemesterResults(req, res) {
    try {
      const { term } = req.params;
      const filters = {
        semester_decision: req.query.decision,
        semester_id: req.query.semester_id
      };
      
      if (!term || term.length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Search term must be at least 2 characters long'
        });
      }

      const results = await semesterResultService.searchSemesterResults(term, filters);
      
      res.json({
        success: true,
        data: results,
        count: results.length,
        searchTerm: term
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/semester-results/student/:studentId/progress - Récupérer la progression académique d'un étudiant
  async getStudentAcademicProgress(req, res) {
    try {
      const progress = await semesterResultService.getStudentAcademicProgress(req.params.studentId);
      
      res.json({
        success: true,
        data: progress
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // PATCH /api/semester-results/semester/:semesterId/bulk-update - Mettre à jour plusieurs résultats de semestre
  async bulkUpdateSemesterResults(req, res) {
    try {
      const updateData = { ...req.body };
      const result = await semesterResultService.bulkUpdateSemesterResults(req.params.semesterId, updateData);
      
      res.json({
        success: true,
        message: `Successfully updated ${result.updatedCount} semester results`,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/semester-results/semester/:semesterId/top-performing - Récupérer les meilleurs étudiants d'un semestre
  async getTopPerformingStudents(req, res) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit) : 10;
      const topStudents = await semesterResultService.getTopPerformingStudents(req.params.semesterId, limit);
      
      res.json({
        success: true,
        data: topStudents,
        count: topStudents.length,
        semester_id: req.params.semesterId,
        limit: limit
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new SemesterResultController();