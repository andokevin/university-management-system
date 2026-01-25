const { SemesterResult, StudentRegistration, Student, Person, Semester, Specialization, Program, University, Grade, Course, TeachingUnit, Sequelize } = require('../models');
const { Op } = Sequelize;

class SemesterResultService {
  async getAllSemesterResults(filters = {}) {
    const whereClause = {};
    
    // Filtres optionnels
    if (filters.registration_id) whereClause.registration_id = filters.registration_id;
    if (filters.semester_id) whereClause.semester_id = filters.semester_id;
    if (filters.semester_decision) whereClause.semester_decision = filters.semester_decision;

    // Filtre par moyenne
    if (filters.min_average || filters.max_average) {
      whereClause.semester_average = {};
      if (filters.min_average) whereClause.semester_average[Op.gte] = parseFloat(filters.min_average);
      if (filters.max_average) whereClause.semester_average[Op.lte] = parseFloat(filters.max_average);
    }

    return await SemesterResult.findAll({
      where: whereClause,
      include: [
        {
          model: StudentRegistration,
          include: [
            {
              model: Student,
              include: [{
                model: Person,
                attributes: ['first_name', 'last_name', 'student_number']
              }]
            },
            {
              model: Specialization,
              attributes: ['specialization_name']
            }
          ]
        },
        {
          model: Semester,
          attributes: ['semester_name', 'semester_number', 'semester_academic_year']
        }
      ],
      order: [
        ['semester_average', 'DESC'],
        ['semester_ranking', 'ASC']
      ]
    });
  }

  async getSemesterResultById(resultId) {
    return await SemesterResult.findByPk(resultId, {
      include: [
        {
          model: StudentRegistration,
          include: [
            {
              model: Student,
              include: [{
                model: Person,
                attributes: { exclude: ['created_at'] }
              }]
            },
            {
              model: Specialization,
              include: [
                {
                  model: Program,
                  attributes: ['program_name', 'program_level'],
                  include: [
                    {
                      model: University,
                      attributes: ['university_name', 'university_city']
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          model: Semester,
          include: [
            {
              model: TeachingUnit,
              include: [
                {
                  model: Course,
                  attributes: ['course_id', 'course_name', 'course_coefficient']
                }
              ]
            }
          ]
        }
      ]
    });
  }

  async createSemesterResult(resultData) {
    // Vérifier que l'inscription existe
    const registration = await StudentRegistration.findByPk(resultData.registration_id);
    if (!registration) {
      throw new Error('Student registration not found');
    }

    // Vérifier que le semestre existe
    const semester = await Semester.findByPk(resultData.semester_id);
    if (!semester) {
      throw new Error('Semester not found');
    }

    // Vérifier les doublons (même inscription, même semestre)
    const existingResult = await SemesterResult.findOne({
      where: {
        registration_id: resultData.registration_id,
        semester_id: resultData.semester_id
      }
    });

    if (existingResult) {
      throw new Error('Semester result already exists for this registration and semester');
    }

    // Valider les données
    this.validateSemesterResultData(resultData);

    return await SemesterResult.create(resultData);
  }

  async updateSemesterResult(resultId, resultData) {
    const semesterResult = await SemesterResult.findByPk(resultId);
    if (!semesterResult) {
      throw new Error('Semester result not found');
    }

    // Vérifier les doublons (sauf pour le résultat actuel)
    if (resultData.registration_id || resultData.semester_id) {
      const whereCondition = {
        registration_id: resultData.registration_id || semesterResult.registration_id,
        semester_id: resultData.semester_id || semesterResult.semester_id,
        semester_result_id: { [Op.ne]: resultId }
      };

      const existingResult = await SemesterResult.findOne({ where: whereCondition });
      if (existingResult) {
        throw new Error('Semester result already exists for this registration and semester');
      }
    }

    // Valider les données
    this.validateSemesterResultData({ ...semesterResult.toJSON(), ...resultData });

    return await semesterResult.update(resultData);
  }

  async deleteSemesterResult(resultId) {
    const semesterResult = await SemesterResult.findByPk(resultId);
    if (!semesterResult) {
      throw new Error('Semester result not found');
    }

    return await semesterResult.destroy();
  }

  async getSemesterResultsByRegistration(registrationId) {
    return await SemesterResult.findAll({
      where: { registration_id: registrationId },
      include: [
        {
          model: Semester,
          include: [
            {
              model: Specialization,
              attributes: ['specialization_name']
            }
          ]
        }
      ],
      order: [
        [Semester, 'semester_academic_year', 'DESC'],
        [Semester, 'semester_number', 'ASC']
      ]
    });
  }

  async getSemesterResultsBySemester(semesterId, filters = {}) {
    const whereClause = { semester_id: semesterId };
    
    if (filters.semester_decision) whereClause.semester_decision = filters.semester_decision;
    if (filters.min_average) whereClause.semester_average = { [Op.gte]: parseFloat(filters.min_average) };
    if (filters.max_average) whereClause.semester_average = { [Op.lte]: parseFloat(filters.max_average) };

    return await SemesterResult.findAll({
      where: whereClause,
      include: [
        {
          model: StudentRegistration,
          include: [
            {
              model: Student,
              include: [{
                model: Person,
                attributes: ['first_name', 'last_name', 'student_number']
              }]
            }
          ]
        }
      ],
      order: [['semester_average', 'DESC']]
    });
  }

  async getSemesterResultsByStudent(studentId, academicYear = null) {
    const includeOptions = [
      {
        model: StudentRegistration,
        where: { student_id: studentId },
        include: [
          {
            model: Specialization,
            attributes: ['specialization_name']
          }
        ]
      },
      {
        model: Semester,
        attributes: ['semester_name', 'semester_number', 'semester_academic_year']
      }
    ];

    const whereClause = {};
    if (academicYear) {
      whereClause['$Semester.semester_academic_year$'] = academicYear;
    }

    return await SemesterResult.findAll({
      where: whereClause,
      include: includeOptions,
      order: [
        [Semester, 'semester_academic_year', 'DESC'],
        [Semester, 'semester_number', 'ASC']
      ]
    });
  }

  async calculateSemesterResult(registrationId, semesterId) {
    const registration = await StudentRegistration.findByPk(registrationId, {
      include: [
        {
          model: Student,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name']
          }]
        }
      ]
    });

    if (!registration) {
      throw new Error('Student registration not found');
    }

    const semester = await Semester.findByPk(semesterId, {
      include: [
        {
          model: TeachingUnit,
          include: [
            {
              model: Course,
              attributes: ['course_id', 'course_coefficient', 'course_credits']
            }
          ]
        }
      ]
    });

    if (!semester) {
      throw new Error('Semester not found');
    }

    // Récupérer toutes les notes de l'étudiant pour ce semestre
    const grades = await Grade.findAll({
      where: {
        student_id: registration.student_id,
        registration_id: registrationId
      },
      include: [
        {
          model: Course,
          where: {
            '$Course.TeachingUnit.semester_id$': semesterId
          },
          include: [
            {
              model: TeachingUnit,
              attributes: ['unit_id']
            }
          ]
        }
      ]
    });

    if (grades.length === 0) {
      throw new Error('No grades found for this student in the specified semester');
    }

    // Calculer la moyenne pondérée
    let totalWeightedAverage = 0;
    let totalCoefficients = 0;
    let totalCredits = 0;
    let earnedCredits = 0;

    grades.forEach(grade => {
      const coefficient = grade.Course.course_coefficient || 1;
      const courseAverage = grade.course_average || 0;
      
      if (courseAverage > 0) {
        totalWeightedAverage += courseAverage * coefficient;
        totalCoefficients += coefficient;
      }

      totalCredits += grade.Course.course_credits || 0;
      
      if (grade.validation_status === 'Validated') {
        earnedCredits += grade.earned_credits || 0;
      }
    });

    const semesterAverage = totalCoefficients > 0 ? totalWeightedAverage / totalCoefficients : 0;

    // Déterminer la décision du semestre
    const semesterDecision = this.determineSemesterDecision(semesterAverage, earnedCredits, totalCredits);

    return {
      registration_id: registrationId,
      semester_id: semesterId,
      semester_average: parseFloat(semesterAverage.toFixed(2)),
      semester_credits_earned: earnedCredits,
      semester_decision: semesterDecision,
      student: {
        student_id: registration.student_id,
        first_name: registration.Student.Person.first_name,
        last_name: registration.Student.Person.last_name
      },
      semester: {
        semester_name: semester.semester_name,
        academic_year: semester.semester_academic_year
      },
      calculations: {
        total_grades: grades.length,
        total_coefficients: totalCoefficients,
        total_credits: totalCredits
      }
    };
  }

  async createOrUpdateSemesterResult(registrationId, semesterId) {
    const calculatedResult = await this.calculateSemesterResult(registrationId, semesterId);
    
    const existingResult = await SemesterResult.findOne({
      where: {
        registration_id: registrationId,
        semester_id: semesterId
      }
    });

    if (existingResult) {
      return await existingResult.update({
        semester_average: calculatedResult.semester_average,
        semester_credits_earned: calculatedResult.semester_credits_earned,
        semester_decision: calculatedResult.semester_decision
      });
    } else {
      return await SemesterResult.create({
        registration_id: registrationId,
        semester_id: semesterId,
        semester_average: calculatedResult.semester_average,
        semester_credits_earned: calculatedResult.semester_credits_earned,
        semester_decision: calculatedResult.semester_decision
      });
    }
  }

  async updateSemesterRanking(semesterId) {
    const semesterResults = await SemesterResult.findAll({
      where: { semester_id: semesterId },
      include: [
        {
          model: StudentRegistration,
          include: [
            {
              model: Student,
              include: [{
                model: Person,
                attributes: ['first_name', 'last_name']
              }]
            }
          ]
        }
      ],
      order: [['semester_average', 'DESC']]
    });

    const updatePromises = semesterResults.map((result, index) =>
      SemesterResult.update(
        { semester_ranking: index + 1 },
        { where: { semester_result_id: result.semester_result_id } }
      )
    );

    await Promise.all(updatePromises);

    return semesterResults.map((result, index) => ({
      ...result.toJSON(),
      semester_ranking: index + 1
    }));
  }

  async getSemesterResultStats(semesterId) {
    const semesterResults = await SemesterResult.findAll({
      where: { semester_id: semesterId },
      include: [
        {
          model: StudentRegistration,
          attributes: ['registration_id']
        }
      ]
    });

    if (semesterResults.length === 0) {
      return {
        semester_id: semesterId,
        total_students: 0,
        averages: null,
        decision_stats: null,
        credit_stats: null
      };
    }

    const totalStudents = semesterResults.length;
    
    // Statistiques des moyennes
    const averageScore = semesterResults.reduce((sum, result) => sum + parseFloat(result.semester_average || 0), 0) / totalStudents;
    const maxScore = Math.max(...semesterResults.map(result => result.semester_average || 0));
    const minScore = Math.min(...semesterResults.map(result => result.semester_average || 0));

    // Statistiques des décisions
    const decisionStats = semesterResults.reduce((acc, result) => {
      const decision = result.semester_decision || 'Unknown';
      acc[decision] = (acc[decision] || 0) + 1;
      return acc;
    }, {});

    // Statistiques des crédits
    const creditStats = {
      total_earned: semesterResults.reduce((sum, result) => sum + (result.semester_credits_earned || 0), 0),
      average_earned: semesterResults.reduce((sum, result) => sum + (result.semester_credits_earned || 0), 0) / totalStudents,
      max_earned: Math.max(...semesterResults.map(result => result.semester_credits_earned || 0)),
      min_earned: Math.min(...semesterResults.map(result => result.semester_credits_earned || 0))
    };

    // Distribution des notes
    const scoreDistribution = {
      '0-4': semesterResults.filter(r => (r.semester_average || 0) >= 0 && (r.semester_average || 0) < 5).length,
      '5-9': semesterResults.filter(r => (r.semester_average || 0) >= 5 && (r.semester_average || 0) < 10).length,
      '10-12': semesterResults.filter(r => (r.semester_average || 0) >= 10 && (r.semester_average || 0) < 12).length,
      '12-14': semesterResults.filter(r => (r.semester_average || 0) >= 12 && (r.semester_average || 0) < 14).length,
      '14-16': semesterResults.filter(r => (r.semester_average || 0) >= 14 && (r.semester_average || 0) < 16).length,
      '16-20': semesterResults.filter(r => (r.semester_average || 0) >= 16 && (r.semester_average || 0) <= 20).length
    };

    return {
      semester_id: semesterId,
      total_students: totalStudents,
      averages: {
        overall: parseFloat(averageScore.toFixed(2)),
        maximum: parseFloat(maxScore.toFixed(2)),
        minimum: parseFloat(minScore.toFixed(2))
      },
      decision_stats: decisionStats,
      credit_stats: creditStats,
      score_distribution: scoreDistribution,
      success_rate: decisionStats['Admitted'] ? 
        ((decisionStats['Admitted'] / totalStudents) * 100).toFixed(2) + '%' : '0%'
    };
  }

  async searchSemesterResults(searchTerm, filters = {}) {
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

    return await SemesterResult.findAll({
      include: [
        {
          model: StudentRegistration,
          include: [
            {
              model: Student,
              include: [{
                model: Person,
                where: studentWhereClause,
                required: true
              }]
            }
          ]
        },
        {
          model: Semester,
          attributes: ['semester_name', 'semester_academic_year']
        }
      ],
      where: {
        ...filters
      },
      limit: 50,
      order: [['semester_average', 'DESC']]
    });
  }

  async getStudentAcademicProgress(studentId) {
    const semesterResults = await this.getSemesterResultsByStudent(studentId);
    
    if (semesterResults.length === 0) {
      return {
        student_id: studentId,
        total_semesters: 0,
        overall_average: null,
        total_credits: 0,
        progress: null
      };
    }

    // Calculer la moyenne générale
    const overallAverage = semesterResults.reduce((sum, result) => sum + parseFloat(result.semester_average || 0), 0) / semesterResults.length;

    // Calculer les crédits totaux
    const totalCredits = semesterResults.reduce((sum, result) => sum + (result.semester_credits_earned || 0), 0);

    // Progression par année
    const progressByYear = semesterResults.reduce((acc, result) => {
      const academicYear = result.Semester.semester_academic_year;
      if (!acc[academicYear]) {
        acc[academicYear] = {
          semesters: [],
          average: 0,
          credits: 0
        };
      }
      acc[academicYear].semesters.push(result);
      return acc;
    }, {});

    // Calculer les moyennes par année
    Object.keys(progressByYear).forEach(year => {
      const yearData = progressByYear[year];
      yearData.average = yearData.semesters.reduce((sum, result) => sum + parseFloat(result.semester_average || 0), 0) / yearData.semesters.length;
      yearData.credits = yearData.semesters.reduce((sum, result) => sum + (result.semester_credits_earned || 0), 0);
    });

    return {
      student_id: studentId,
      total_semesters: semesterResults.length,
      overall_average: parseFloat(overallAverage.toFixed(2)),
      total_credits: totalCredits,
      progress_by_year: progressByYear,
      latest_result: semesterResults[0] ? {
        semester: semesterResults[0].Semester.semester_name,
        average: semesterResults[0].semester_average,
        decision: semesterResults[0].semester_decision
      } : null
    };
  }

  // Méthodes utilitaires
  validateSemesterResultData(data) {
    if (data.semester_average && (data.semester_average < 0 || data.semester_average > 20)) {
      throw new Error('Semester average must be between 0 and 20');
    }

    if (data.semester_credits_earned && data.semester_credits_earned < 0) {
      throw new Error('Semester credits earned cannot be negative');
    }

    const validDecisions = ['Admitted', 'Admitted with compensation', 'Repeat', 'Deferred'];
    if (data.semester_decision && !validDecisions.includes(data.semester_decision)) {
      throw new Error(`Semester decision must be one of: ${validDecisions.join(', ')}`);
    }
  }

  determineSemesterDecision(average, earnedCredits, totalCredits) {
    if (average >= 10 && earnedCredits >= (totalCredits * 0.6)) {
      return 'Admitted';
    } else if (average >= 8 && average < 10 && earnedCredits >= (totalCredits * 0.5)) {
      return 'Admitted with compensation';
    } else if (average >= 6 && average < 8) {
      return 'Repeat';
    } else {
      return 'Deferred';
    }
  }

  async bulkUpdateSemesterResults(semesterId, updateData) {
    const result = await SemesterResult.update(
      updateData,
      {
        where: {
          semester_id: semesterId
        }
      }
    );

    return {
      updatedCount: result[0],
      semester_id: semesterId
    };
  }

  async getTopPerformingStudents(semesterId, limit = 10) {
    return await SemesterResult.findAll({
      where: { semester_id: semesterId },
      include: [
        {
          model: StudentRegistration,
          include: [
            {
              model: Student,
              include: [{
                model: Person,
                attributes: ['first_name', 'last_name', 'student_number']
              }]
            }
          ]
        }
      ],
      order: [['semester_average', 'DESC']],
      limit: limit
    });
  }
}

module.exports = new SemesterResultService();