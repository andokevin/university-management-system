const { TeacherUniversity, Teacher, University, Person } = require('../models');

class TeacherUniversityService {
  async getAllTeacherUniversities(filters = {}) {
    const whereClause = {};
    if (filters.teacher_id) whereClause.teacher_id = filters.teacher_id;
    if (filters.university_id) whereClause.university_id = filters.university_id;
    if (filters.teacher_role) whereClause.teacher_role = filters.teacher_role;

    return await TeacherUniversity.findAll({
      where: whereClause,
      include: [
        { 
          model: Teacher,
          include: [{ model: Person, attributes: ['person_first_name', 'person_last_name', 'person_email'] }]
        },
        { 
          model: University,
          attributes: ['university_id', 'university_name', 'university_code']
        }
      ]
    });
  }

  async getTeacherUniversityById(id) {
    return await TeacherUniversity.findByPk(id, {
      include: [
        { 
          model: Teacher,
          include: [{ model: Person }]
        },
        { 
          model: University,
          attributes: ['university_id', 'university_name', 'university_code']
        }
      ]
    });
  }

  async createTeacherUniversity(data) {
    const teacherUniversity = await TeacherUniversity.create(data);
    return await this.getTeacherUniversityById(teacherUniversity.teacher_university_id);
  }

  async updateTeacherUniversity(id, data) {
    const teacherUniversity = await TeacherUniversity.findByPk(id);
    if (!teacherUniversity) {
      throw new Error('TeacherUniversity not found');
    }
    await teacherUniversity.update(data);
    return await this.getTeacherUniversityById(id);
  }

  async deleteTeacherUniversity(id) {
    const teacherUniversity = await TeacherUniversity.findByPk(id);
    if (!teacherUniversity) {
      throw new Error('TeacherUniversity not found');
    }
    await teacherUniversity.destroy();
    return true;
  }

  async getTeacherUniversitiesByTeacher(teacherId) {
    return await TeacherUniversity.findAll({
      where: { teacher_id: teacherId },
      include: [
        { 
          model: University,
          attributes: ['university_id', 'university_name', 'university_code']
        }
      ]
    });
  }

  async getTeacherUniversitiesByUniversity(universityId) {
    return await TeacherUniversity.findAll({
      where: { university_id: universityId },
      include: [
        { 
          model: Teacher,
          include: [{ model: Person, attributes: ['person_first_name', 'person_last_name', 'person_email'] }]
        }
      ]
    });
  }

  async getTeacherUniversitiesByRole(role) {
    return await TeacherUniversity.findAll({
      where: { teacher_role: role },
      include: [
        { 
          model: Teacher,
          include: [{ model: Person, attributes: ['person_first_name', 'person_last_name', 'person_email'] }]
        },
        { 
          model: University,
          attributes: ['university_id', 'university_name', 'university_code']
        }
      ]
    });
  }
}

module.exports = new TeacherUniversityService();
