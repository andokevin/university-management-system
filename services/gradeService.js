const { Grade, Student, Person, Course, TeachingUnit, StudentRegistration, Specialization, Program, University, Sequelize } = require('../models');
const { Op } = Sequelize;

class GradeService {
  async getAllGrades(filters = {}) {
    const whereClause = {};
    
    // Filtres optionnels
    if (filters.grade_student) whereClause.grade_student = filters.grade_student;
    if (filters.grade_course) whereClause.grade_course = filters.grade_course;
    if (filters.grade_registration) whereClause.grade_registration = filters.grade_registration;
    if (filters.grade_validation_status) whereClause.grade_validation_status = filters.grade_validation_status;
    if (filters.grade_session) whereClause.grade_session = filters.grade_session;

    // Filtre par note minimale/maximale
    if (filters.min_average || filters.max_average) {
      whereClause.grade_course_average = {};
      if (filters.min_average) whereClause.grade_course_average[Op.gte] = parseFloat(filters.min_average);
      if (filters.max_average) whereClause.grade_course_average[Op.lte] = parseFloat(filters.max_average);
    }

    return await Grade.findAll({
      where: whereClause,
      include: [
        {
          model: Student,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name', 'student_number']
          }]
        },
        {
          model: Course,
          include: [
            {
              model: TeachingUnit,
              attributes: ['unit_name', 'unit_code']
            },
            {
              model: Prospective,
              include: [{
                model: Person,
                attributes: ['first_name', 'last_name']
              }]
            }
          ]
        },
        {
          model: StudentRegistration,
          attributes: ['academic_year', 'level']
        }
      ],
      order: [
        ['grade_course_average', 'DESC'],
        ['grade_student', 'ASC']
      ]
    });
  }

  async getGradeById(gradeId) {
    return await Grade.findByPk(gradeId, {
      include: [
        {
          model: Student,
          include: [{
            model: Person,
            attributes: { exclude: ['created_at'] }
          }]
        },
        {
          model: Course,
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
                attributes: ['first_name', 'last_name', 'personal_email']
              }]
            }
          ]
        },
        {
          model: StudentRegistration,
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
    });
  }

  async createGrade(gradeData) {
    // Vérifier que l'étudiant existe
    const student = await Student.findByPk(gradeData.grade_student);
    if (!student) {
      throw new Error('Student not found');
    }

    // Vérifier que le cours existe
    const course = await Course.findByPk(gradeData.grade_course);
    if (!course) {
      throw new Error('Course not found');
    }

    // Vérifier que l'inscription existe
    const registration = await StudentRegistration.findByPk(gradeData.grade_registration);
    if (!registration) {
      throw new Error('Student registration not found');
    }

    // Vérifier que l'étudiant est bien inscrit à ce cours
    if (registration.student_id !== gradeData.grade_student) {
      throw new Error('Student is not registered in this registration');
    }

    // Vérifier les doublons (même étudiant, même cours, même session)
    const existingGrade = await Grade.findOne({
      where: {
        grade_student: gradeData.grade_student,
        grade_course: gradeData.grade_course,
        grade_session: gradeData.grade_session || 1
      }
    });

    if (existingGrade) {
      throw new Error('Grade already exists for this student, course, and session');
    }

    // Calculer la moyenne si les notes sont fournies
    if (gradeData.grade_continuous_assessment !== undefined || gradeData.grade_exam_grade !== undefined) {
      gradeData.grade_course_average = this.calculateCourseAverage(
        gradeData.grade_continuous_assessment,
        gradeData.grade_exam_grade,
        course.course_coefficient
      );

      // Déterminer le statut de validation
      gradeData.grade_validation_status = this.determineValidationStatus(gradeData.grade_course_average);
      
      // Déterminer les crédits obtenus
      gradeData.grade_earned_credits = this.determineEarnedCredits(
        gradeData.grade_validation_status,
        course.course_credits
      );
    }

    return await Grade.create(gradeData);
  }

  async updateGrade(gradeId, gradeData) {
    const grade = await Grade.findByPk(gradeId);
    if (!grade) {
      throw new Error('Grade not found');
    }

    // Vérifier les doublons (sauf pour la note actuelle)
    if (gradeData.grade_student || gradeData.grade_course || gradeData.grade_session) {
      const whereCondition = {
        grade_id: { [Op.ne]: gradeId }
      };

      if (gradeData.grade_student) whereCondition.grade_student = gradeData.grade_student;
      if (gradeData.grade_course) whereCondition.grade_course = gradeData.grade_course;
      if (gradeData.grade_session) whereCondition.grade_session = gradeData.grade_session;

      const existingGrade = await Grade.findOne({ where: whereCondition });
      if (existingGrade) {
        throw new Error('Grade already exists for this student, course, and session');
      }
    }

    // Récupérer le cours pour le coefficient
    const course = await Course.findByPk(grade.grade_course);

    // Recalculer la moyenne si les notes sont modifiées
    if (gradeData.grade_continuous_assessment !== undefined || gradeData.grade_exam_grade !== undefined) {
      const continuousAssessment = gradeData.grade_continuous_assessment !== undefined 
        ? gradeData.grade_continuous_assessment 
        : grade.grade_continuous_assessment;
      
      const examGrade = gradeData.grade_exam_grade !== undefined 
        ? gradeData.grade_exam_grade 
        : grade.grade_exam_grade;

      gradeData.grade_course_average = this.calculateCourseAverage(
        continuousAssessment,
        examGrade,
        course.course_coefficient
      );

      // Mettre à jour le statut de validation
      gradeData.grade_validation_status = this.determineValidationStatus(gradeData.grade_course_average);
      
      // Mettre à jour les crédits obtenus
      gradeData.grade_earned_credits = this.determineEarnedCredits(
        gradeData.grade_validation_status,
        course.course_credits
      );
    }

    return await grade.update(gradeData);
  }

  async deleteGrade(gradeId) {
    const grade = await Grade.findByPk(gradeId);
    if (!grade) {
      throw new Error('Grade not found');
    }

    return await grade.destroy();
  }

  async getGradesByStudent(studentId, filters = {}) {
    const whereClause = { grade_student: studentId };
    
    if (filters.grade_validation_status) whereClause.grade_validation_status = filters.grade_validation_status;
    if (filters.grade_session) whereClause.grade_session = filters.grade_session;
    if (filters.academic_year) {
      // Filtrer par année académique via l'inscription
      const registration = await StudentRegistration.findOne({
        where: { student_id: studentId, academic_year: filters.academic_year }
      });
      if (registration) {
        whereClause.grade_registration = registration.registration_id;
      }
    }

    return await Grade.findAll({
      where: whereClause,
      include: [
        {
          model: Course,
          include: [
            {
              model: TeachingUnit,
              attributes: ['unit_name', 'unit_code', 'unit_credits']
            },
            {
              model: Prospective,
              include: [{
                model: Person,
                attributes: ['first_name', 'last_name']
              }]
            }
          ]
        },
        {
          model: StudentRegistration,
          attributes: ['academic_year', 'level']
        }
      ],
      order: [
        [Course, TeachingUnit, 'unit_name', 'ASC'],
        ['grade_session', 'ASC']
      ]
    });
  }

  async getGradesByCourse(courseId, filters = {}) {
    const whereClause = { grade_course: courseId };
    
    if (filters.grade_validation_status) whereClause.grade_validation_status = filters.grade_validation_status;
    if (filters.grade_session) whereClause.grade_session = filters.grade_session;
    if (filters.min_average) whereClause.grade_course_average = { [Op.gte]: parseFloat(filters.min_average) };
    if (filters.max_average) whereClause.grade_course_average = { [Op.lte]: parseFloat(filters.max_average) };

    return await Grade.findAll({
      where: whereClause,
      include: [
        {
          model: Student,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name', 'student_number']
          }]
        },
        {
          model: StudentRegistration,
          attributes: ['academic_year', 'level']
        }
      ],
      order: [['grade_course_average', 'DESC']]
    });
  }

  async getGradesByRegistration(registrationId) {
    return await Grade.findAll({
      where: { grade_registration: registrationId },
      include: [
        {
          model: Student,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name']
          }]
        },
        {
          model: Course,
          include: [
            {
              model: TeachingUnit,
              attributes: ['unit_name', 'unit_code', 'unit_credits']
            },
            {
              model: Prospective,
              include: [{
                model: Person,
                attributes: ['first_name', 'last_name']
              }]
            }
          ]
        }
      ],
      order: [
        [Course, 'course_code', 'ASC'],
        ['grade_session', 'ASC']
      ]
    });
  }

  async updateGradeStatus(gradeId, status) {
    const grade = await Grade.findByPk(gradeId);
    if (!grade) {
      throw new Error('Grade not found');
    }

    if (!['Validated', 'Not Validated', 'Retake'].includes(status)) {
      throw new Error('Invalid status value');
    }

    // Récupérer le cours pour les crédits
    const course = await Course.findByPk(grade.grade_course);

    const updateData = {
      grade_validation_status: status,
      grade_earned_credits: this.determineEarnedCredits(status, course.course_credits)
    };

    return await grade.update(updateData);
  }

  async calculateStudentAverage(studentId, academicYear = null) {
    let grades;
    
    if (academicYear) {
      const registration = await StudentRegistration.findOne({
        where: { student_id: studentId, academic_year: academicYear }
      });
      if (registration) {
        grades = await this.getGradesByRegistration(registration.registration_id);
      } else {
        grades = [];
      }
    } else {
      grades = await this.getGradesByStudent(studentId);
    }

    if (grades.length === 0) {
      return {
        student_id: studentId,
        academic_year: academicYear,
        overall_average: null,
        total_credits: 0,
        earned_credits: 0,
        validated_courses: 0,
        total_courses: 0
      };
    }

    // Calculer la moyenne pondérée
    let totalWeightedAverage = 0;
    let totalCoefficients = 0;
    let totalCredits = 0;
    let earnedCredits = 0;
    let validatedCourses = 0;

    grades.forEach(grade => {
      const coefficient = grade.Course.course_coefficient;
      const average = grade.grade_course_average || 0;
      
      if (average > 0) {
        totalWeightedAverage += average * coefficient;
        totalCoefficients += coefficient;
      }

      totalCredits += grade.Course.course_credits || 0;
      
      if (grade.grade_validation_status === 'Validated') {
        earnedCredits += grade.grade_earned_credits || 0;
        validatedCourses++;
      }
    });

    const overallAverage = totalCoefficients > 0 ? totalWeightedAverage / totalCoefficients : 0;

    return {
      student_id: studentId,
      academic_year: academicYear,
      overall_average: parseFloat(overallAverage.toFixed(2)),
      total_credits: totalCredits,
      earned_credits: earnedCredits,
      validated_courses: validatedCourses,
      total_courses: grades.length,
      completion_rate: totalCredits > 0 ? ((earnedCredits / totalCredits) * 100).toFixed(2) + '%' : '0%'
    };
  }

  async getGradeStats(courseId = null, academicYear = null) {
    const whereClause = {};
    
    if (courseId) whereClause.grade_course = courseId;

    let grades;
    if (academicYear) {
      // Filtrer par année académique via les inscriptions
      const registrations = await StudentRegistration.findAll({
        where: { academic_year: academicYear },
        attributes: ['registration_id']
      });
      const registrationIds = registrations.map(r => r.registration_id);
      whereClause.grade_registration = { [Op.in]: registrationIds };
    }

    grades = await Grade.findAll({
      where: whereClause,
      include: [
        {
          model: Course,
          attributes: ['course_name', 'course_coefficient']
        }
      ]
    });

    if (grades.length === 0) {
      return {
        total_grades: 0,
        averages: null,
        validation_stats: null,
        distribution: null
      };
    }

    // Statistiques générales
    const totalGrades = grades.length;
    
    // Moyennes
    const continuousAvg = grades.reduce((sum, grade) => sum + parseFloat(grade.grade_continuous_assessment || 0), 0) / totalGrades;
    const examAvg = grades.reduce((sum, grade) => sum + parseFloat(grade.grade_exam_grade || 0), 0) / totalGrades;
    const courseAvg = grades.reduce((sum, grade) => sum + parseFloat(grade.grade_course_average || 0), 0) / totalGrades;

    // Statistiques de validation
    const validationStats = grades.reduce((acc, grade) => {
      const status = grade.grade_validation_status || 'Not Validated';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    // Distribution des notes
    const distribution = {
      '0-4': grades.filter(g => (g.grade_course_average || 0) >= 0 && (g.grade_course_average || 0) < 5).length,
      '5-9': grades.filter(g => (g.grade_course_average || 0) >= 5 && (g.grade_course_average || 0) < 10).length,
      '10-12': grades.filter(g => (g.grade_course_average || 0) >= 10 && (g.grade_course_average || 0) < 12).length,
      '12-14': grades.filter(g => (g.grade_course_average || 0) >= 12 && (g.grade_course_average || 0) < 14).length,
      '14-16': grades.filter(g => (g.grade_course_average || 0) >= 14 && (g.grade_course_average || 0) < 16).length,
      '16-20': grades.filter(g => (g.grade_course_average || 0) >= 16 && (g.grade_course_average || 0) <= 20).length
    };

    return {
      total_grades: totalGrades,
      averages: {
        continuous_assessment: parseFloat(continuousAvg.toFixed(2)),
        exam: parseFloat(examAvg.toFixed(2)),
        course: parseFloat(courseAvg.toFixed(2))
      },
      validation_stats: validationStats,
      distribution: distribution,
      success_rate: validationStats['Validated'] ? 
        ((validationStats['Validated'] / totalGrades) * 100).toFixed(2) + '%' : '0%'
    };
  }

  async bulkCreateGrades(gradesData) {
    const transaction = await sequelize.transaction();
    
    try {
      const createdGrades = [];
      
      for (const gradeData of gradesData) {
        // Validation pour chaque note
        const student = await Student.findByPk(gradeData.grade_student, { transaction });
        if (!student) {
          throw new Error(`Student not found for grade: ${gradeData.grade_student}`);
        }

        const course = await Course.findByPk(gradeData.grade_course, { transaction });
        if (!course) {
          throw new Error(`Course not found for grade: ${gradeData.grade_course}`);
        }

        const registration = await StudentRegistration.findByPk(gradeData.grade_registration, { transaction });
        if (!registration) {
          throw new Error(`Registration not found for grade: ${gradeData.grade_registration}`);
        }

        // Vérifier les doublons
        const existingGrade = await Grade.findOne({
          where: {
            grade_student: gradeData.grade_student,
            grade_course: gradeData.grade_course,
            grade_session: gradeData.grade_session || 1
          },
          transaction
        });

        if (existingGrade) {
          throw new Error(`Grade already exists for student ${gradeData.grade_student}, course ${gradeData.grade_course}, session ${gradeData.grade_session}`);
        }

        // Calculer la moyenne
        if (gradeData.grade_continuous_assessment !== undefined || gradeData.grade_exam_grade !== undefined) {
          gradeData.grade_course_average = this.calculateCourseAverage(
            gradeData.grade_continuous_assessment,
            gradeData.grade_exam_grade,
            course.course_coefficient
          );

          gradeData.grade_validation_status = this.determineValidationStatus(gradeData.grade_course_average);
          gradeData.grade_earned_credits = this.determineEarnedCredits(
            gradeData.grade_validation_status,
            course.course_credits
          );
        }

        const grade = await Grade.create(gradeData, { transaction });
        createdGrades.push(grade);
      }

      await transaction.commit();
      return createdGrades;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getRetakeGrades(studentId = null, courseId = null) {
    const whereClause = { grade_validation_status: 'Retake' };
    
    if (studentId) whereClause.grade_student = studentId;
    if (courseId) whereClause.grade_course = courseId;

    return await Grade.findAll({
      where: whereClause,
      include: [
        {
          model: Student,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name', 'student_number']
          }]
        },
        {
          model: Course,
          include: [
            {
              model: TeachingUnit,
              attributes: ['unit_name']
            }
          ]
        },
        {
          model: StudentRegistration,
          attributes: ['academic_year']
        }
      ],
      order: [
        ['grade_student', 'ASC'],
        ['grade_course', 'ASC']
      ]
    });
  }

  // Méthodes utilitaires
  calculateCourseAverage(continuousAssessment, examGrade, coefficient = 1) {
    const cc = parseFloat(continuousAssessment || 0);
    const exam = parseFloat(examGrade || 0);
    
    // Calcul basique : moyenne pondérée (40% CC, 60% Examen)
    // Peut être adapté selon les règles de l'université
    const average = (cc * 0.4) + (exam * 0.6);
    
    return parseFloat(average.toFixed(2));
  }

  determineValidationStatus(average) {
    if (average >= 10) return 'Validated';
    if (average >= 7) return 'Retake';
    return 'Not Validated';
  }

  determineEarnedCredits(validationStatus, courseCredits) {
    if (validationStatus === 'Validated') {
      return courseCredits || 0;
    }
    return 0;
  }

  async searchGrades(searchTerm, filters = {}) {
    if (!searchTerm || searchTerm.length < 2) {
      throw new Error('Search term must be at least 2 characters long');
    }

    const studentWhereClause = {
      [Op.or]: [
        { first_name: { [Op.like]: `%${searchTerm}%` } },
        { last_name: { [Op.like]: `%${searchTerm}%` } },
        { student_number: { [Op.like]: `%${searchTerm}%` } }
      ]
    };

    const courseWhereClause = {
      [Op.or]: [
        { course_code: { [Op.like]: `%${searchTerm}%` } },
        { course_name: { [Op.like]: `%${searchTerm}%` } }
      ]
    };

    return await Grade.findAll({
      include: [
        {
          model: Student,
          include: [{
            model: Person,
            where: studentWhereClause,
            required: false
          }],
          required: false
        },
        {
          model: Course,
          where: courseWhereClause,
          required: false,
          include: [
            {
              model: TeachingUnit,
              attributes: ['unit_name']
            }
          ]
        }
      ],
      where: {
        [Op.or]: [
          { '$Student.Person.first_name$': { [Op.like]: `%${searchTerm}%` } },
          { '$Student.Person.last_name$': { [Op.like]: `%${searchTerm}%` } },
          { '$Student.Person.student_number$': { [Op.like]: `%${searchTerm}%` } },
          { '$Course.course_code$': { [Op.like]: `%${searchTerm}%` } },
          { '$Course.course_name$': { [Op.like]: `%${searchTerm}%` } },
          { grade_comments: { [Op.like]: `%${searchTerm}%` } }
        ],
        ...filters
      },
      limit: 50,
      order: [['grade_course_average', 'DESC']]
    });
  }
}

module.exports = new GradeService();