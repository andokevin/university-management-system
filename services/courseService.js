const { Course, TeachingUnit, Prospective, Person, Grade, Student, StudentRegistration, Specialization, Program, University, Sequelize } = require('../models');
const { Op } = Sequelize;

class CourseService {
  async getAllCourses(filters = {}) {
    const whereClause = {};
    
    // Filtres optionnels
    if (filters.course_unit) whereClause.course_unit = filters.course_unit;
    if (filters.course_teacher) whereClause.course_teacher = filters.course_teacher;
    if (filters.course_code) whereClause.course_code = { [Op.like]: `%${filters.course_code}%` };

    return await Course.findAll({
      where: whereClause,
      include: [
        {
          model: TeachingUnit,
          include: [
            {
              model: Semester,
              include: [
                {
                  model: Specialization,
                  include: [{
                    model: Program,
                    attributes: ['program_name', 'program_code']
                  }]
                }
              ]
            }
          ]
        },
        {
          model: Prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name']
          }]
        },
        {
          model: Grade,
          attributes: ['grade_id'],
          required: false
        }
      ],
      order: [['course_code', 'ASC']]
    });
  }

  async getCourseById(courseId) {
    return await Course.findByPk(courseId, {
      include: [
        {
          model: TeachingUnit,
          include: [
            {
              model: Semester,
              include: [
                {
                  model: Specialization,
                  include: [{
                    model: Program,
                    attributes: ['program_name', 'program_code', 'level']
                  }]
                }
              ]
            }
          ]
        },
        {
          model: Prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name', 'personal_email', 'phone']
          }]
        },
        {
          model: Grade,
          include: [
            {
              model: Student,
              include: [{
                model: Person,
                attributes: ['first_name', 'last_name', 'student_number']
              }]
            }
          ],
          limit: 50,
          order: [['created_at', 'DESC']]
        }
      ]
    });
  }

  async createCourse(courseData) {
    // Vérifier que l'unité d'enseignement existe
    const teachingUnit = await TeachingUnit.findByPk(courseData.course_unit);
    if (!teachingUnit) {
      throw new Error('Teaching unit not found');
    }

    // Vérifier que l'enseignant existe et a le bon rôle
    const teacher = await Prospective.findByPk(courseData.course_teacher);
    if (!teacher || teacher.prospective_role !== 'teacher') {
      throw new Error('Teacher not found or prospective is not a teacher');
    }

    // Vérifier les doublons de code de cours dans la même unité
    const existingCourse = await Course.findOne({
      where: {
        course_unit: courseData.course_unit,
        course_code: courseData.course_code
      }
    });

    if (existingCourse) {
      throw new Error('Course code already exists in this teaching unit');
    }

    // Valider les heures
    this.validateCourseHours(courseData);

    return await Course.create(courseData);
  }

  async updateCourse(courseId, courseData) {
    const course = await Course.findByPk(courseId);
    if (!course) {
      throw new Error('Course not found');
    }

    // Vérifier les doublons de code (sauf pour le cours actuel)
    if (courseData.course_code) {
      const existingCourse = await Course.findOne({
        where: {
          course_unit: course.course_unit,
          course_code: courseData.course_code,
          course_id: { [Op.ne]: courseId }
        }
      });

      if (existingCourse) {
        throw new Error('Course code already exists in this teaching unit');
      }
    }

    // Valider les heures si fournies
    if (courseData.course_total_hours || courseData.course_lecture_hours || 
        courseData.course_tutorial_hours || courseData.course_practical_hours) {
      const updatedData = { ...course.toJSON(), ...courseData };
      this.validateCourseHours(updatedData);
    }

    return await course.update(courseData);
  }

  async deleteCourse(courseId) {
    const course = await Course.findByPk(courseId);
    if (!course) {
      throw new Error('Course not found');
    }

    // Vérifier les dépendances (notes)
    const gradeCount = await Grade.count({ where: { course_id: courseId } });
    if (gradeCount > 0) {
      throw new Error('Cannot delete course with associated grades');
    }

    return await course.destroy();
  }

  async getCoursesByTeacher(teacherId, filters = {}) {
    const whereClause = { course_teacher: teacherId };
    
    if (filters.course_unit) whereClause.course_unit = filters.course_unit;

    return await Course.findAll({
      where: whereClause,
      include: [
        {
          model: TeachingUnit,
          include: [
            {
              model: Semester,
              include: [
                {
                  model: Specialization,
                  include: [{
                    model: Program,
                    attributes: ['program_name']
                  }]
                }
              ]
            }
          ]
        },
        {
          model: Grade,
          attributes: ['grade_id'],
          required: false
        }
      ],
      order: [['course_code', 'ASC']]
    });
  }

  async getCoursesByTeachingUnit(unitId) {
    return await Course.findAll({
      where: { course_unit: unitId },
      include: [
        {
          model: Prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name']
          }]
        },
        {
          model: Grade,
          attributes: ['grade_id'],
          required: false
        }
      ],
      order: [['course_code', 'ASC']]
    });
  }

  async getCoursesByProgram(programId, semesterNumber = null) {
    const includeOptions = [
      {
        model: TeachingUnit,
        include: [
          {
            model: Semester,
            where: semesterNumber ? { semester_number: semesterNumber } : {},
            include: [
              {
                model: Specialization,
                where: { program_id: programId },
                include: [{
                  model: Program,
                  attributes: ['program_name', 'program_code']
                }]
              }
            ]
          }
        ]
      },
      {
        model: Prospective,
        include: [{
          model: Person,
          attributes: ['first_name', 'last_name']
        }]
      }
    ];

    return await Course.findAll({
      include: includeOptions,
      order: [
        [TeachingUnit, Semester, 'semester_number', 'ASC'],
        ['course_code', 'ASC']
      ]
    });
  }

  async assignTeacherToCourse(courseId, teacherId) {
    const course = await Course.findByPk(courseId);
    if (!course) {
      throw new Error('Course not found');
    }

    const teacher = await Prospective.findByPk(teacherId);
    if (!teacher || teacher.prospective_role !== 'teacher') {
      throw new Error('Teacher not found or prospective is not a teacher');
    }

    return await course.update({ course_teacher: teacherId });
  }

  async getCourseWithStudents(courseId) {
    const course = await Course.findByPk(courseId, {
      include: [
        {
          model: TeachingUnit,
          include: [
            {
              model: Semester,
              include: [
                {
                  model: Specialization,
                  include: [{
                    model: Program,
                    attributes: ['program_name']
                  }]
                }
              ]
            }
          ]
        },
        {
          model: Prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name']
          }]
        },
        {
          model: Grade,
          include: [
            {
              model: Student,
              include: [
                {
                  model: Person,
                  attributes: ['first_name', 'last_name', 'personal_email']
                },
                {
                  model: StudentRegistration,
                  where: {
                    academic_year: new Date().getFullYear() + '-' + (new Date().getFullYear() + 1)
                  },
                  required: false
                }
              ]
            }
          ]
        }
      ]
    });

    if (!course) {
      throw new Error('Course not found');
    }

    // Extraire les étudiants uniques
    const students = course.Grades
      .map(grade => grade.Student)
      .filter((student, index, self) => 
        index === self.findIndex(s => s.student_id === student.student_id)
      );

    return {
      course: {
        course_id: course.course_id,
        course_code: course.course_code,
        course_name: course.course_name,
        teacher: course.Prospective ? {
          first_name: course.Prospective.Person.first_name,
          last_name: course.Prospective.Person.last_name
        } : null,
        teaching_unit: course.TeachingUnit ? {
          unit_name: course.TeachingUnit.unit_name,
          semester: course.TeachingUnit.Semester ? {
            semester_number: course.TeachingUnit.Semester.semester_number,
            specialization: course.TeachingUnit.Semester.Specialization ? {
              specialization_name: course.TeachingUnit.Semester.Specialization.specialization_name,
              program: course.TeachingUnit.Semester.Specialization.Program.program_name
            } : null
          } : null
        } : null
      },
      students: students.map(student => ({
        student_id: student.student_id,
        student_number: student.student_number,
        first_name: student.Person.first_name,
        last_name: student.Person.last_name,
        email: student.Person.personal_email,
        current_registration: student.StudentRegistrations && student.StudentRegistrations[0] 
          ? student.StudentRegistrations[0] 
          : null
      })),
      total_students: students.length
    };
  }

  async getCourseStats(courseId) {
    const course = await Course.findByPk(courseId, {
      include: [
        {
          model: Grade,
          attributes: ['grade_id', 'continuous_assessment', 'exam_grade', 'moodle_ec', 'validation_status']
        }
      ]
    });

    if (!course) {
      throw new Error('Course not found');
    }

    const grades = course.Grades || [];
    const totalStudents = grades.length;

    if (totalStudents === 0) {
      return {
        course_id: courseId,
        total_students: 0,
        averages: null,
        validation_stats: null
      };
    }

    // Calcul des moyennes
    const continuousAvg = grades.reduce((sum, grade) => sum + parseFloat(grade.continuous_assessment || 0), 0) / totalStudents;
    const examAvg = grades.reduce((sum, grade) => sum + parseFloat(grade.exam_grade || 0), 0) / totalStudents;
    const courseAvg = grades.reduce((sum, grade) => sum + parseFloat(grade.moodle_ec || 0), 0) / totalStudents;

    // Statistiques de validation
    const validationStats = grades.reduce((acc, grade) => {
      const status = grade.validation_status || 'Non validé';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    // Distribution des notes
    const gradeDistribution = {
      '0-4': grades.filter(g => (g.moodle_ec || 0) >= 0 && (g.moodle_ec || 0) < 5).length,
      '5-9': grades.filter(g => (g.moodle_ec || 0) >= 5 && (g.moodle_ec || 0) < 10).length,
      '10-14': grades.filter(g => (g.moodle_ec || 0) >= 10 && (g.moodle_ec || 0) < 15).length,
      '15-20': grades.filter(g => (g.moodle_ec || 0) >= 15 && (g.moodle_ec || 0) <= 20).length
    };

    return {
      course_id: courseId,
      course_name: course.course_name,
      total_students: totalStudents,
      averages: {
        continuous_assessment: parseFloat(continuousAvg.toFixed(2)),
        exam: parseFloat(examAvg.toFixed(2)),
        course: parseFloat(courseAvg.toFixed(2))
      },
      validation_stats: validationStats,
      grade_distribution: gradeDistribution,
      success_rate: validationStats['Validé'] ? 
        ((validationStats['Validé'] / totalStudents) * 100).toFixed(2) + '%' : '0%'
    };
  }

  async searchCourses(searchTerm, filters = {}) {
    if (!searchTerm || searchTerm.length < 2) {
      throw new Error('Search term must be at least 2 characters long');
    }

    const whereClause = {
      [Op.or]: [
        { course_code: { [Op.like]: `%${searchTerm}%` } },
        { course_name: { [Op.like]: `%${searchTerm}%` } }
      ]
    };

    if (filters.course_unit) whereClause.course_unit = filters.course_unit;
    if (filters.course_teacher) whereClause.course_teacher = filters.course_teacher;

    return await Course.findAll({
      where: whereClause,
      include: [
        {
          model: TeachingUnit,
          include: [
            {
              model: Semester,
              include: [
                {
                  model: Specialization,
                  include: [{
                    model: Program,
                    attributes: ['program_name']
                  }]
                }
              ]
            }
          ]
        },
        {
          model: Prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name']
          }]
        }
      ],
      limit: 50,
      order: [['course_code', 'ASC']]
    });
  }

  async validateCourseHours(courseData) {
    const totalHours = courseData.course_total_hours || 0;
    const lectureHours = courseData.course_lecture_hours || 0;
    const tutorialHours = courseData.course_tutorial_hours || 0;
    const practicalHours = courseData.course_practical_hours || 0;

    const calculatedTotal = lectureHours + tutorialHours + practicalHours;

    if (totalHours > 0 && Math.abs(totalHours - calculatedTotal) > 1) {
      throw new Error('Total hours do not match the sum of lecture, tutorial, and practical hours');
    }

    if (lectureHours < 0 || tutorialHours < 0 || practicalHours < 0) {
      throw new Error('Hours cannot be negative');
    }
  }

  async getTeacherWorkload(teacherId, academicYear = null) {
    const courses = await this.getCoursesByTeacher(teacherId);
    
    const workload = courses.reduce((acc, course) => {
      const totalHours = course.course_total_hours || 0;
      acc.total_hours += totalHours;
      acc.total_courses += 1;
      acc.total_credits += course.course_credits || 0;
      
      // Par type d'heures
      acc.lecture_hours += course.course_lecture_hours || 0;
      acc.tutorial_hours += course.course_tutorial_hours || 0;
      acc.practical_hours += course.course_practical_hours || 0;

      return acc;
    }, {
      total_hours: 0,
      total_courses: 0,
      total_credits: 0,
      lecture_hours: 0,
      tutorial_hours: 0,
      practical_hours: 0
    });

    return {
      teacher_id: teacherId,
      academic_year: academicYear,
      ...workload
    };
  }

  async bulkCreateCourses(coursesData) {
    const transaction = await sequelize.transaction();
    
    try {
      const createdCourses = [];
      
      for (const courseData of coursesData) {
        // Validation pour chaque cours
        const teachingUnit = await TeachingUnit.findByPk(courseData.course_unit, { transaction });
        if (!teachingUnit) {
          throw new Error(`Teaching unit not found for course: ${courseData.course_code}`);
        }

        const teacher = await Prospective.findByPk(courseData.course_teacher, { transaction });
        if (!teacher || teacher.prospective_role !== 'teacher') {
          throw new Error(`Teacher not found or not a teacher for course: ${courseData.course_code}`);
        }

        // Vérifier les doublons
        const existingCourse = await Course.findOne({
          where: {
            course_unit: courseData.course_unit,
            course_code: courseData.course_code
          },
          transaction
        });

        if (existingCourse) {
          throw new Error(`Course code already exists: ${courseData.course_code}`);
        }

        // Valider les heures
        this.validateCourseHours(courseData);

        const course = await Course.create(courseData, { transaction });
        createdCourses.push(course);
      }

      await transaction.commit();
      return createdCourses;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getCoursesWithoutTeacher() {
    return await Course.findAll({
      where: {
        course_teacher: null
      },
      include: [
        {
          model: TeachingUnit,
          include: [
            {
              model: Semester,
              include: [
                {
                  model: Specialization,
                  include: [{
                    model: Program,
                    attributes: ['program_name']
                  }]
                }
              ]
            }
          ]
        }
      ],
      order: [['course_code', 'ASC']]
    });
  }
}

module.exports = new CourseService();