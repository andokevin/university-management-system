const teacherService = require('../services/teacherService');

class TeacherController {
  async getAllTeachers(req, res) {
    try {
      const filters = {
        teacher_main_university_id: req.query.university_id,
        teacher_academic_title: req.query.academic_title
      };

      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const teachers = await teacherService.getAllTeachers(filters);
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

  async getTeacherById(req, res) {
    try {
      const teacher = await teacherService.getTeacherById(req.params.id);
      
      if (!teacher) {
        return res.status(404).json({
          success: false,
          error: 'Teacher not found'
        });
      }

      res.json({
        success: true,
        data: teacher
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async createTeacher(req, res) {
    try {
      const teacherData = {
        teacher_person_id: req.body.teacher_person_id,
        teacher_main_university_id: req.body.teacher_main_university_id,
        teacher_academic_title: req.body.teacher_academic_title
      };

      const teacher = await teacherService.createTeacher(teacherData);
      
      res.status(201).json({
        success: true,
        message: 'Teacher created successfully',
        data: teacher
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async updateTeacher(req, res) {
    try {
      const teacherData = { ...req.body };
      delete teacherData.teacher_id;

      const teacher = await teacherService.updateTeacher(req.params.id, teacherData);
      
      res.json({
        success: true,
        message: 'Teacher updated successfully',
        data: teacher
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async deleteTeacher(req, res) {
    try {
      await teacherService.deleteTeacher(req.params.id);
      
      res.json({
        success: true,
        message: 'Teacher deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async getTeacherByUniversity(req, res) {
    try {
      const teachers = await teacherService.getTeacherByUniversity(req.params.universityId);
      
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

  async getTeacherWithCourses(req, res) {
    try {
      const teacher = await teacherService.getTeacherWithCourses(req.params.id);
      
      if (!teacher) {
        return res.status(404).json({
          success: false,
          error: 'Teacher not found'
        });
      }

      res.json({
        success: true,
        data: teacher
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getTeachersByAcademicTitle(req, res) {
    try {
      const teachers = await teacherService.getTeachersByAcademicTitle(req.params.title);
      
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
}

module.exports = new TeacherController();
