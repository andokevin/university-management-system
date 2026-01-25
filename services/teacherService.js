const { Teacher, Person, University, Course, TeachingUnit } = require('../models');

class TeacherService {
  async getAllTeachers(filters = {}) {
    const whereClause = {};
    if (filters.teacher_main_university_id) whereClause.teacher_main_university_id = filters.teacher_main_university_id;
    if (filters.teacher_academic_title) whereClause.teacher_academic_title = filters.teacher_academic_title;

    return await Teacher.findAll({
      where: whereClause,
      include: [
        { 
          model: Person,
          attributes: ['person_first_name', 'person_last_name', 'person_birth_date', 'person_phone', 'person_email']
        },
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        }
      ],
      order: [[Person, 'person_last_name', 'ASC']]
    });
  }

  async getTeacherById(teacherId) {
    return await Teacher.findByPk(teacherId, {
      include: [
        { 
          model: Person,
          attributes: { exclude: ['created_at'] }
        },
        { 
          model: University,
          attributes: ['university_id', 'university_name', 'university_code']
        }
      ]
    });
  }

  async createTeacher(teacherData) {
    const teacher = await Teacher.create(teacherData);
    return await this.getTeacherById(teacher.teacher_id);
  }

  async updateTeacher(teacherId, teacherData) {
    const teacher = await Teacher.findByPk(teacherId);
    if (!teacher) {
      throw new Error('Teacher not found');
    }
    await teacher.update(teacherData);
    return await this.getTeacherById(teacherId);
  }

  async deleteTeacher(teacherId) {
    const teacher = await Teacher.findByPk(teacherId);
    if (!teacher) {
      throw new Error('Teacher not found');
    }
    await teacher.destroy();
    return { deleted: true };
  }

  async getTeacherByUniversity(universityId) {
    return await Teacher.findAll({
      where: { teacher_main_university_id: universityId },
      include: [
        { 
          model: Person,
          attributes: ['person_first_name', 'person_last_name', 'person_phone', 'person_email']
        },
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        }
      ],
      order: [[Person, 'person_last_name', 'ASC']]
    });
  }

  async getTeacherWithCourses(teacherId) {
    return await Teacher.findByPk(teacherId, {
      include: [
        { 
          model: Person,
          attributes: { exclude: ['created_at'] }
        },
        { 
          model: University,
          attributes: ['university_id', 'university_name', 'university_code']
        },
        {
          model: Course,
          attributes: ['course_id', 'course_code', 'course_name'],
          include: [{ model: TeachingUnit }]
        }
      ]
    });
  }

  async getTeachersByAcademicTitle(title) {
    return await Teacher.findAll({
      where: { teacher_academic_title: title },
      include: [
        { 
          model: Person,
          attributes: ['person_first_name', 'person_last_name', 'person_phone', 'person_email']
        },
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        }
      ],
      order: [[Person, 'person_last_name', 'ASC']]
    });
  }
}

module.exports = new TeacherService();
