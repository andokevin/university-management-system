const courseTeacherService = require('../services/courseTeacherService');

class CourseTeacherController {
  async getAllCourseTeachers(req, res) {
    try {
      const filters = {
        academic_year: req.query.academic_year,
        teaching_type: req.query.teaching_type
      };

      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const courseTeachers = await courseTeacherService.getAllCourseTeachers(filters);
      res.json({
        success: true,
        data: courseTeachers,
        count: courseTeachers.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getCourseTeacherById(req, res) {
    try {
      const courseTeacher = await courseTeacherService.getCourseTeacherById(req.params.courseId);
      
      if (!courseTeacher) {
        return res.status(404).json({
          success: false,
          error: 'CourseTeacher not found'
        });
      }

      res.json({
        success: true,
        data: courseTeacher
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async createCourseTeacher(req, res) {
    try {
      const courseTeacherData = {
        course_id: req.body.course_id,
        teacher_id: req.body.teacher_id,
        academic_year: req.body.academic_year,
        teaching_type: req.body.teaching_type || 'primary'
      };

      const courseTeacher = await courseTeacherService.createCourseTeacher(courseTeacherData);
      
      res.status(201).json({
        success: true,
        message: 'CourseTeacher created successfully',
        data: courseTeacher
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async updateCourseTeacher(req, res) {
    try {
      const courseTeacherData = { ...req.body };
      delete courseTeacherData.course_id;

      const courseTeacher = await courseTeacherService.updateCourseTeacher(req.params.courseId, courseTeacherData);
      
      res.json({
        success: true,
        message: 'CourseTeacher updated successfully',
        data: courseTeacher
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async deleteCourseTeacher(req, res) {
    try {
      await courseTeacherService.deleteCourseTeacher(req.params.courseId);
      
      res.json({
        success: true,
        message: 'CourseTeacher deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async getCourseTeachersByTeacher(req, res) {
    try {
      const courseTeachers = await courseTeacherService.getCourseTeachersByTeacher(req.params.teacherId);
      
      res.json({
        success: true,
        data: courseTeachers,
        count: courseTeachers.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getCourseTeachersByCourse(req, res) {
    try {
      const courseTeachers = await courseTeacherService.getCourseTeachersByCourse(req.params.courseId);
      
      res.json({
        success: true,
        data: courseTeachers,
        count: courseTeachers.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getCourseTeachersByAcademicYear(req, res) {
    try {
      const courseTeachers = await courseTeacherService.getCourseTeachersByAcademicYear(req.params.year);
      
      res.json({
        success: true,
        data: courseTeachers,
        count: courseTeachers.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new CourseTeacherController();
