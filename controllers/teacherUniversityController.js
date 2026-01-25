const teacherUniversityService = require('../services/teacherUniversityService');

class TeacherUniversityController {
  async getAllTeacherUniversities(req, res) {
    try {
      const filters = {
        teacher_id: req.query.teacher_id,
        university_id: req.query.university_id,
        teacher_role: req.query.teacher_role
      };

      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const teacherUniversities = await teacherUniversityService.getAllTeacherUniversities(filters);
      res.json({
        success: true,
        data: teacherUniversities,
        count: teacherUniversities.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getTeacherUniversityById(req, res) {
    try {
      const teacherUniversity = await teacherUniversityService.getTeacherUniversityById(req.params.id);
      
      if (!teacherUniversity) {
        return res.status(404).json({
          success: false,
          error: 'TeacherUniversity not found'
        });
      }

      res.json({
        success: true,
        data: teacherUniversity
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async createTeacherUniversity(req, res) {
    try {
      const teacherUniversityData = {
        teacher_id: req.body.teacher_id,
        university_id: req.body.university_id,
        teacher_role: req.body.teacher_role,
        contrat_type: req.body.contrat_type,
        start_date: req.body.start_date,
        end_date: req.body.end_date
      };

      const teacherUniversity = await teacherUniversityService.createTeacherUniversity(teacherUniversityData);
      
      res.status(201).json({
        success: true,
        message: 'TeacherUniversity created successfully',
        data: teacherUniversity
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async updateTeacherUniversity(req, res) {
    try {
      const teacherUniversityData = { ...req.body };
      delete teacherUniversityData.teacher_university_id;

      const teacherUniversity = await teacherUniversityService.updateTeacherUniversity(req.params.id, teacherUniversityData);
      
      res.json({
        success: true,
        message: 'TeacherUniversity updated successfully',
        data: teacherUniversity
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async deleteTeacherUniversity(req, res) {
    try {
      await teacherUniversityService.deleteTeacherUniversity(req.params.id);
      
      res.json({
        success: true,
        message: 'TeacherUniversity deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async getTeacherUniversitiesByTeacher(req, res) {
    try {
      const teacherUniversities = await teacherUniversityService.getTeacherUniversitiesByTeacher(req.params.teacherId);
      
      res.json({
        success: true,
        data: teacherUniversities,
        count: teacherUniversities.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getTeacherUniversitiesByUniversity(req, res) {
    try {
      const teacherUniversities = await teacherUniversityService.getTeacherUniversitiesByUniversity(req.params.universityId);
      
      res.json({
        success: true,
        data: teacherUniversities,
        count: teacherUniversities.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getTeacherUniversitiesByRole(req, res) {
    try {
      const teacherUniversities = await teacherUniversityService.getTeacherUniversitiesByRole(req.params.role);
      
      res.json({
        success: true,
        data: teacherUniversities,
        count: teacherUniversities.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new TeacherUniversityController();
