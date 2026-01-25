const { CourseTeacher, Course, Teacher, Person } = require('../models');

class CourseTeacherService {
  async getAllCourseTeachers(filters = {}) {
    const whereClause = {};
    if (filters.academic_year) whereClause.academic_year = filters.academic_year;
    if (filters.teaching_type) whereClause.teaching_type = filters.teaching_type;

    return await CourseTeacher.findAll({
      where: whereClause,
      include: [
        { model: Course },
        { 
          model: Teacher,
          include: [{ model: Person }]
        }
      ]
    });
  }

  async getCourseTeacherById(courseId) {
    return await CourseTeacher.findByPk(courseId, {
      include: [
        { model: Course },
        { 
          model: Teacher,
          include: [{ model: Person }]
        }
      ]
    });
  }

  async createCourseTeacher(data) {
    const courseTeacher = await CourseTeacher.create(data);
    return await this.getCourseTeacherById(courseTeacher.course_id);
  }

  async updateCourseTeacher(courseId, data) {
    const courseTeacher = await CourseTeacher.findByPk(courseId);
    if (!courseTeacher) {
      throw new Error('CourseTeacher not found');
    }
    await courseTeacher.update(data);
    return await this.getCourseTeacherById(courseId);
  }

  async deleteCourseTeacher(courseId) {
    const courseTeacher = await CourseTeacher.findByPk(courseId);
    if (!courseTeacher) {
      throw new Error('CourseTeacher not found');
    }
    await courseTeacher.destroy();
    return true;
  }

  async getCourseTeachersByTeacher(teacherId) {
    return await CourseTeacher.findAll({
      where: { teacher_id: teacherId },
      include: [
        { model: Course },
        { 
          model: Teacher,
          include: [{ model: Person }]
        }
      ]
    });
  }

  async getCourseTeachersByCourse(courseId) {
    return await CourseTeacher.findAll({
      where: { course_id: courseId },
      include: [
        { model: Course },
        { 
          model: Teacher,
          include: [{ model: Person }]
        }
      ]
    });
  }

  async getCourseTeachersByAcademicYear(year) {
    return await CourseTeacher.findAll({
      where: { academic_year: year },
      include: [
        { model: Course },
        { 
          model: Teacher,
          include: [{ model: Person }]
        }
      ]
    });
  }
}

module.exports = new CourseTeacherService();
