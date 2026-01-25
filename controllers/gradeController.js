const gradeService = require('../services/gradeService');

class GradeController {
  // GET /api/grades - Récupérer toutes les notes
  async getAllGrades(req, res) {
    try {
      const filters = {
        grade_student: req.query.student_id,
        grade_course: req.query.course_id,
        grade_registration: req.query.registration_id,
        grade_validation_status: req.query.status,
        grade_session: req.query.session,
        min_average: req.query.min_average,
        max_average: req.query.max_average
      };

      // Nettoyer les filtres undefined
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const grades = await gradeService.getAllGrades(filters);
      
      res.json({
        success: true,
        data: grades,
        count: grades.length,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/grades/:id - Récupérer une note par ID
  async getGradeById(req, res) {
    try {
      const grade = await gradeService.getGradeById(req.params.id);
      
      if (!grade) {
        return res.status(404).json({
          success: false,
          error: 'Grade not found'
        });
      }

      res.json({
        success: true,
        data: grade
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/grades - Créer une nouvelle note
  async createGrade(req, res) {
    try {
      const gradeData = {
        grade_student: req.body.student_id,
        grade_course: req.body.course_id,
        grade_registration: req.body.registration_id,
        grade_continuous_assessment: req.body.continuous_assessment,
        grade_exam_grade: req.body.exam_grade,
        grade_course_average: req.body.course_average,
        grade_validation_status: req.body.validation_status,
        grade_earned_credits: req.body.earned_credits,
        grade_session: req.body.session || 1,
        grade_comments: req.body.comments
      };

      // Validation des données requises
      if (!gradeData.grade_student || !gradeData.grade_course || !gradeData.grade_registration) {
        return res.status(400).json({
          success: false,
          error: 'student_id, course_id, and registration_id are required'
        });
      }

      const grade = await gradeService.createGrade(gradeData);
      
      res.status(201).json({
        success: true,
        message: 'Grade created successfully',
        data: grade
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // PUT /api/grades/:id - Mettre à jour une note
  async updateGrade(req, res) {
    try {
      const gradeData = { ...req.body };
      delete gradeData.grade_id; // Empêcher la modification de l'ID

      const grade = await gradeService.updateGrade(req.params.id, gradeData);
      
      res.json({
        success: true,
        message: 'Grade updated successfully',
        data: grade
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // DELETE /api/grades/:id - Supprimer une note
  async deleteGrade(req, res) {
    try {
      await gradeService.deleteGrade(req.params.id);
      
      res.json({
        success: true,
        message: 'Grade deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/grades/student/:studentId - Récupérer les notes d'un étudiant
  async getGradesByStudent(req, res) {
    try {
      const filters = {
        grade_validation_status: req.query.status,
        grade_session: req.query.session,
        academic_year: req.query.academic_year
      };

      const grades = await gradeService.getGradesByStudent(req.params.studentId, filters);
      
      res.json({
        success: true,
        data: grades,
        count: grades.length,
        student_id: req.params.studentId,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/grades/course/:courseId - Récupérer les notes d'un cours
  async getGradesByCourse(req, res) {
    try {
      const filters = {
        grade_validation_status: req.query.status,
        grade_session: req.query.session,
        min_average: req.query.min_average,
        max_average: req.query.max_average
      };

      const grades = await gradeService.getGradesByCourse(req.params.courseId, filters);
      
      res.json({
        success: true,
        data: grades,
        count: grades.length,
        course_id: req.params.courseId,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/grades/registration/:registrationId - Récupérer les notes d'une inscription
  async getGradesByRegistration(req, res) {
    try {
      const grades = await gradeService.getGradesByRegistration(req.params.registrationId);
      
      res.json({
        success: true,
        data: grades,
        count: grades.length,
        registration_id: req.params.registrationId
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // PATCH /api/grades/:id/status - Mettre à jour le statut d'une note
  async updateGradeStatus(req, res) {
    try {
      const { status } = req.body;
      
      if (!['Validated', 'Not Validated', 'Retake'].includes(status)) {
        return res.status(400).json({
          success: false,
          error: 'Status must be "Validated", "Not Validated", or "Retake"'
        });
      }

      const grade = await gradeService.updateGradeStatus(req.params.id, status);
      
      res.json({
        success: true,
        message: `Grade status updated to ${status}`,
        data: grade
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/grades/student/:studentId/average - Calculer la moyenne d'un étudiant
  async calculateStudentAverage(req, res) {
    try {
      const academicYear = req.query.academic_year;
      const average = await gradeService.calculateStudentAverage(req.params.studentId, academicYear);
      
      res.json({
        success: true,
        data: average
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/grades/stats/overview - Récupérer les statistiques des notes
  async getGradeStats(req, res) {
    try {
      const courseId = req.query.course_id;
      const academicYear = req.query.academic_year;
      const stats = await gradeService.getGradeStats(courseId, academicYear);
      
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

  // POST /api/grades/bulk-create - Créer plusieurs notes en lot
  async bulkCreateGrades(req, res) {
    try {
      const { grades } = req.body;
      
      if (!grades || !Array.isArray(grades) || grades.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'grades array is required and must not be empty'
        });
      }

      const createdGrades = await gradeService.bulkCreateGrades(grades);
      
      res.status(201).json({
        success: true,
        message: `Successfully created ${createdGrades.length} grades`,
        data: createdGrades
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/grades/retake/list - Récupérer les notes de rattrapage
  async getRetakeGrades(req, res) {
    try {
      const studentId = req.query.student_id;
      const courseId = req.query.course_id;
      const grades = await gradeService.getRetakeGrades(studentId, courseId);
      
      res.json({
        success: true,
        data: grades,
        count: grades.length,
        filters: {
          student_id: studentId || 'all',
          course_id: courseId || 'all'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/grades/search/:term - Rechercher des notes
  async searchGrades(req, res) {
    try {
      const { term } = req.params;
      const filters = {
        grade_validation_status: req.query.status,
        grade_session: req.query.session
      };
      
      if (!term || term.length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Search term must be at least 2 characters long'
        });
      }

      const grades = await gradeService.searchGrades(term, filters);
      
      res.json({
        success: true,
        data: grades,
        count: grades.length,
        searchTerm: term
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new GradeController();