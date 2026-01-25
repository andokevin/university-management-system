const courseService = require('../services/courseService');

class CourseController {
  // GET /api/courses - Récupérer tous les cours
  async getAllCourses(req, res) {
    try {
      const filters = {
        course_unit: req.query.unit_id,
        course_teacher: req.query.teacher_id,
        course_code: req.query.code
      };

      // Nettoyer les filtres undefined
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const courses = await courseService.getAllCourses(filters);
      
      res.json({
        success: true,
        data: courses,
        count: courses.length,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/courses/:id - Récupérer un cours par ID
  async getCourseById(req, res) {
    try {
      const course = await courseService.getCourseById(req.params.id);
      
      if (!course) {
        return res.status(404).json({
          success: false,
          error: 'Course not found'
        });
      }

      res.json({
        success: true,
        data: course
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/courses - Créer un nouveau cours
  async createCourse(req, res) {
    try {
      const courseData = {
        course_unit: req.body.unit_id,
        course_teacher: req.body.teacher_id,
        course_code: req.body.code,
        course_name: req.body.name,
        course_total_hours: req.body.total_hours,
        course_lecture_hours: req.body.lecture_hours,
        course_tutorial_hours: req.body.tutorial_hours,
        course_practical_hours: req.body.practical_hours,
        course_coefficient: req.body.coefficient,
        course_credits: req.body.credits || 3
      };

      // Validation des données requises
      if (!courseData.course_unit || !courseData.course_teacher || !courseData.course_code || 
          !courseData.course_name || !courseData.course_coefficient) {
        return res.status(400).json({
          success: false,
          error: 'unit_id, teacher_id, code, name, and coefficient are required'
        });
      }

      const course = await courseService.createCourse(courseData);
      
      res.status(201).json({
        success: true,
        message: 'Course created successfully',
        data: course
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // PUT /api/courses/:id - Mettre à jour un cours
  async updateCourse(req, res) {
    try {
      const courseData = { ...req.body };
      delete courseData.course_id; // Empêcher la modification de l'ID

      const course = await courseService.updateCourse(req.params.id, courseData);
      
      res.json({
        success: true,
        message: 'Course updated successfully',
        data: course
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // DELETE /api/courses/:id - Supprimer un cours
  async deleteCourse(req, res) {
    try {
      await courseService.deleteCourse(req.params.id);
      
      res.json({
        success: true,
        message: 'Course deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/courses/teacher/:teacherId - Récupérer les cours d'un enseignant
  async getCoursesByTeacher(req, res) {
    try {
      const filters = {
        course_unit: req.query.unit_id
      };

      const courses = await courseService.getCoursesByTeacher(req.params.teacherId, filters);
      
      res.json({
        success: true,
        data: courses,
        count: courses.length,
        teacher_id: req.params.teacherId,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/courses/unit/:unitId - Récupérer les cours d'une unité d'enseignement
  async getCoursesByTeachingUnit(req, res) {
    try {
      const courses = await courseService.getCoursesByTeachingUnit(req.params.unitId);
      
      res.json({
        success: true,
        data: courses,
        count: courses.length,
        unit_id: req.params.unitId
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/courses/program/:programId - Récupérer les cours d'un programme
  async getCoursesByProgram(req, res) {
    try {
      const semesterNumber = req.query.semester ? parseInt(req.query.semester) : null;
      const courses = await courseService.getCoursesByProgram(req.params.programId, semesterNumber);
      
      res.json({
        success: true,
        data: courses,
        count: courses.length,
        program_id: req.params.programId,
        filters: semesterNumber ? { semester: semesterNumber } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // PATCH /api/courses/:id/assign-teacher - Assigner un enseignant à un cours
  async assignTeacherToCourse(req, res) {
    try {
      const { teacher_id } = req.body;
      
      if (!teacher_id) {
        return res.status(400).json({
          success: false,
          error: 'teacher_id is required'
        });
      }

      const course = await courseService.assignTeacherToCourse(req.params.id, teacher_id);
      
      res.json({
        success: true,
        message: 'Teacher assigned to course successfully',
        data: course
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/courses/:id/students - Récupérer les étudiants d'un cours
  async getCourseWithStudents(req, res) {
    try {
      const courseWithStudents = await courseService.getCourseWithStudents(req.params.id);
      
      res.json({
        success: true,
        data: courseWithStudents
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/courses/:id/stats - Récupérer les statistiques d'un cours
  async getCourseStats(req, res) {
    try {
      const stats = await courseService.getCourseStats(req.params.id);
      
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

  // GET /api/courses/search/:term - Rechercher des cours
  async searchCourses(req, res) {
    try {
      const { term } = req.params;
      const filters = {
        course_unit: req.query.unit_id,
        course_teacher: req.query.teacher_id
      };
      
      if (!term || term.length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Search term must be at least 2 characters long'
        });
      }

      const courses = await courseService.searchCourses(term, filters);
      
      res.json({
        success: true,
        data: courses,
        count: courses.length,
        searchTerm: term
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/courses/teacher/:teacherId/workload - Récupérer la charge de travail d'un enseignant
  async getTeacherWorkload(req, res) {
    try {
      const academicYear = req.query.academic_year;
      const workload = await courseService.getTeacherWorkload(req.params.teacherId, academicYear);
      
      res.json({
        success: true,
        data: workload
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/courses/bulk-create - Créer plusieurs cours en lot
  async bulkCreateCourses(req, res) {
    try {
      const { courses } = req.body;
      
      if (!courses || !Array.isArray(courses) || courses.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'courses array is required and must not be empty'
        });
      }

      const createdCourses = await courseService.bulkCreateCourses(courses);
      
      res.status(201).json({
        success: true,
        message: `Successfully created ${createdCourses.length} courses`,
        data: createdCourses
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/courses/unassigned/list - Récupérer les cours sans enseignant
  async getCoursesWithoutTeacher(req, res) {
    try {
      const courses = await courseService.getCoursesWithoutTeacher();
      
      res.json({
        success: true,
        data: courses,
        count: courses.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new CourseController();