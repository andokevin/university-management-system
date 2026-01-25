const semesterService = require('../services/semesterService');

class SemesterController {
  // GET /api/semesters - Récupérer tous les semestres
  async getAllSemesters(req, res) {
    try {
      const filters = {
        semester_specialization: req.query.specialization_id,
        semester_number: req.query.number,
        semester_academic_year: req.query.academic_year
      };

      // Nettoyer les filtres undefined
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const semesters = await semesterService.getAllSemesters(filters);
      
      res.json({
        success: true,
        data: semesters,
        count: semesters.length,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/semesters/:id - Récupérer un semestre par ID
  async getSemesterById(req, res) {
    try {
      const semester = await semesterService.getSemesterById(req.params.id);
      
      if (!semester) {
        return res.status(404).json({
          success: false,
          error: 'Semester not found'
        });
      }

      res.json({
        success: true,
        data: semester
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/semesters - Créer un nouveau semestre
  async createSemester(req, res) {
    try {
      const semesterData = {
        semester_specialization: req.body.specialization_id,
        semester_number: req.body.number,
        semester_name: req.body.name,
        semester_credits: req.body.credits || 30,
        semester_academic_year: req.body.academic_year
      };

      // Validation des données requises
      if (!semesterData.semester_specialization || !semesterData.semester_number || !semesterData.semester_academic_year) {
        return res.status(400).json({
          success: false,
          error: 'specialization_id, number, and academic_year are required'
        });
      }

      const semester = await semesterService.createSemester(semesterData);
      
      res.status(201).json({
        success: true,
        message: 'Semester created successfully',
        data: semester
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // PUT /api/semesters/:id - Mettre à jour un semestre
  async updateSemester(req, res) {
    try {
      const semesterData = { ...req.body };
      delete semesterData.semester_id; // Empêcher la modification de l'ID

      const semester = await semesterService.updateSemester(req.params.id, semesterData);
      
      res.json({
        success: true,
        message: 'Semester updated successfully',
        data: semester
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // DELETE /api/semesters/:id - Supprimer un semestre
  async deleteSemester(req, res) {
    try {
      await semesterService.deleteSemester(req.params.id);
      
      res.json({
        success: true,
        message: 'Semester deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/semesters/specialization/:specializationId - Récupérer les semestres d'une spécialisation
  async getSemestersBySpecialization(req, res) {
    try {
      const filters = {
        semester_academic_year: req.query.academic_year
      };

      const semesters = await semesterService.getSemestersBySpecialization(req.params.specializationId, filters);
      
      res.json({
        success: true,
        data: semesters,
        count: semesters.length,
        specialization_id: req.params.specializationId,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/semesters/program/:programId - Récupérer les semestres d'un programme
  async getSemestersByProgram(req, res) {
    try {
      const academicYear = req.query.academic_year;
      const semesters = await semesterService.getSemestersByProgram(req.params.programId, academicYear);
      
      res.json({
        success: true,
        data: semesters,
        count: semesters.length,
        program_id: req.params.programId,
        filters: academicYear ? { academic_year: academicYear } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/semesters/current/list - Récupérer les semestres en cours
  async getCurrentSemesters(req, res) {
    try {
      const universityId = req.query.university_id;
      const programLevel = req.query.program_level;
      const semesters = await semesterService.getCurrentSemesters(universityId, programLevel);
      
      res.json({
        success: true,
        data: semesters,
        count: semesters.length,
        filters: {
          university_id: universityId || 'all',
          program_level: programLevel || 'all'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/semesters/:id/stats - Récupérer les statistiques d'un semestre
  async getSemesterStats(req, res) {
    try {
      const stats = await semesterService.getSemesterStats(req.params.id);
      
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

  // GET /api/semesters/:id/progress - Récupérer la progression d'un semestre
  async getSemesterProgress(req, res) {
    try {
      const progress = await semesterService.getSemesterProgress(req.params.id);
      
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

  // GET /api/semesters/search/:term - Rechercher des semestres
  async searchSemesters(req, res) {
    try {
      const { term } = req.params;
      const filters = {
        semester_specialization: req.query.specialization_id,
        semester_academic_year: req.query.academic_year
      };
      
      if (!term || term.length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Search term must be at least 2 characters long'
        });
      }

      const semesters = await semesterService.searchSemesters(term, filters);
      
      res.json({
        success: true,
        data: semesters,
        count: semesters.length,
        searchTerm: term
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/semesters/bulk-create - Créer plusieurs semestres en lot
  async bulkCreateSemesters(req, res) {
    try {
      const { semesters } = req.body;
      
      if (!semesters || !Array.isArray(semesters) || semesters.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'semesters array is required and must not be empty'
        });
      }

      const createdSemesters = await semesterService.bulkCreateSemesters(semesters);
      
      res.status(201).json({
        success: true,
        message: `Successfully created ${createdSemesters.length} semesters`,
        data: createdSemesters
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/semesters/performance/low - Récupérer les semestres avec faible performance
  async getSemestersWithLowPerformance(req, res) {
    try {
      const semesterId = req.query.semester_id;
      const threshold = req.query.threshold ? parseFloat(req.query.threshold) : 10;
      
      const lowPerformanceSemesters = await semesterService.getSemestersWithLowPerformance(semesterId, threshold);
      
      res.json({
        success: true,
        data: lowPerformanceSemesters,
        count: lowPerformanceSemesters.length,
        threshold: threshold
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new SemesterController();