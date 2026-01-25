const { Semester, Specialization, Program, University, TeachingUnit, Course, Prospective, Person, SemesterResult, StudentRegistration, Student, Sequelize } = require('../models');
const { Op } = Sequelize;

class SemesterService {
  async getAllSemesters(filters = {}) {
    const whereClause = {};
    
    // Filtres optionnels
    if (filters.semester_specialization) whereClause.semester_specialization = filters.semester_specialization;
    if (filters.semester_number) whereClause.semester_number = filters.semester_number;
    if (filters.semester_academic_year) whereClause.semester_academic_year = filters.semester_academic_year;

    return await Semester.findAll({
      where: whereClause,
      include: [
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
        },
        {
          model: TeachingUnit,
          attributes: ['unit_id', 'unit_name', 'unit_credits'],
          required: false
        }
      ],
      order: [
        ['semester_academic_year', 'DESC'],
        ['semester_number', 'ASC']
      ]
    });
  }

  async getSemesterById(semesterId) {
    return await Semester.findByPk(semesterId, {
      include: [
        {
          model: Specialization,
          include: [
            {
              model: Program,
              include: [
                {
                  model: University,
                  attributes: ['university_name', 'university_city']
                }
              ]
            }
          ]
        },
        {
          model: TeachingUnit,
          include: [
            {
              model: Course,
              include: [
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
          order: [['unit_code', 'ASC']]
        },
        {
          model: SemesterResult,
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
          limit: 10,
          order: [['semester_average', 'DESC']]
        }
      ]
    });
  }

  async createSemester(semesterData) {
    // Vérifier que la spécialisation existe
    const specialization = await Specialization.findByPk(semesterData.semester_specialization);
    if (!specialization) {
      throw new Error('Specialization not found');
    }

    // Vérifier les doublons (même spécialisation, même numéro, même année)
    const existingSemester = await Semester.findOne({
      where: {
        semester_specialization: semesterData.semester_specialization,
        semester_number: semesterData.semester_number,
        semester_academic_year: semesterData.semester_academic_year
      }
    });

    if (existingSemester) {
      throw new Error('Semester already exists for this specialization, number, and academic year');
    }

    // Valider le numéro de semestre selon le niveau
    await this.validateSemesterNumber(semesterData.semester_number, semesterData.semester_specialization);

    // Générer un nom de semestre si non fourni
    if (!semesterData.semester_name) {
      semesterData.semester_name = this.generateSemesterName(semesterData.semester_number, semesterData.semester_academic_year);
    }

    return await Semester.create(semesterData);
  }

  async updateSemester(semesterId, semesterData) {
    const semester = await Semester.findByPk(semesterId);
    if (!semester) {
      throw new Error('Semester not found');
    }

    // Vérifier les doublons (sauf pour le semestre actuel)
    if (semesterData.semester_number || semesterData.semester_academic_year) {
      const whereCondition = {
        semester_specialization: semester.semester_specialization,
        semester_id: { [Op.ne]: semesterId }
      };

      if (semesterData.semester_number) whereCondition.semester_number = semesterData.semester_number;
      if (semesterData.semester_academic_year) whereCondition.semester_academic_year = semesterData.semester_academic_year;

      const existingSemester = await Semester.findOne({ where: whereCondition });
      if (existingSemester) {
        throw new Error('Semester already exists for this specialization, number, and academic year');
      }
    }

    // Valider le numéro de semestre si modifié
    if (semesterData.semester_number) {
      await this.validateSemesterNumber(semesterData.semester_number, semester.semester_specialization);
    }

    return await semester.update(semesterData);
  }

  async deleteSemester(semesterId) {
    const semester = await Semester.findByPk(semesterId);
    if (!semester) {
      throw new Error('Semester not found');
    }

    // Vérifier les dépendances (unités d'enseignement, résultats)
    const teachingUnitCount = await TeachingUnit.count({ where: { semester_id: semesterId } });
    const resultCount = await SemesterResult.count({ where: { semester_id: semesterId } });

    if (teachingUnitCount > 0 || resultCount > 0) {
      throw new Error('Cannot delete semester with associated teaching units or results');
    }

    return await semester.destroy();
  }

  async getSemestersBySpecialization(specializationId, filters = {}) {
    const whereClause = { semester_specialization: specializationId };
    
    if (filters.semester_academic_year) whereClause.semester_academic_year = filters.semester_academic_year;

    return await Semester.findAll({
      where: whereClause,
      include: [
        {
          model: TeachingUnit,
          attributes: ['unit_id', 'unit_name', 'unit_credits'],
          required: false
        },
        {
          model: SemesterResult,
          attributes: ['semester_result_id'],
          required: false
        }
      ],
      order: [
        ['semester_academic_year', 'DESC'],
        ['semester_number', 'ASC']
      ]
    });
  }

  async getSemestersByProgram(programId, academicYear = null) {
    const includeOptions = [
      {
        model: Specialization,
        where: { program_id: programId },
        include: [
          {
            model: Program,
            attributes: ['program_name', 'program_level']
          }
        ]
      },
      {
        model: TeachingUnit,
        attributes: ['unit_id', 'unit_name'],
        required: false
      }
    ];

    const whereClause = {};
    if (academicYear) {
      whereClause.semester_academic_year = academicYear;
    }

    return await Semester.findAll({
      where: whereClause,
      include: includeOptions,
      order: [
        ['semester_academic_year', 'DESC'],
        ['semester_number', 'ASC']
      ]
    });
  }

  async getCurrentSemesters(universityId = null, programLevel = null) {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1; // 1-12
    
    // Déterminer le semestre actuel basé sur le mois
    const currentSemester = currentMonth >= 9 || currentMonth <= 1 ? 1 : 2;
    const academicYear = currentMonth >= 9 ? `${currentYear}-${currentYear + 1}` : `${currentYear - 1}-${currentYear}`;

    const whereClause = {
      semester_academic_year: academicYear,
      semester_number: currentSemester
    };

    const includeOptions = [
      {
        model: Specialization,
        include: [
          {
            model: Program,
            include: [
              {
                model: University,
                where: universityId ? { university_id: universityId } : {},
                attributes: ['university_name', 'university_city']
              }
            ],
            where: programLevel ? { program_level: programLevel } : {}
          }
        ]
      },
      {
        model: TeachingUnit,
        attributes: ['unit_id', 'unit_name'],
        required: false
      }
    ];

    return await Semester.findAll({
      where: whereClause,
      include: includeOptions,
      order: [[Specialization, Program, 'program_name', 'ASC']]
    });
  }

  async getSemesterStats(semesterId) {
    const semester = await Semester.findByPk(semesterId, {
      include: [
        {
          model: TeachingUnit,
          include: [
            {
              model: Course,
              attributes: ['course_id', 'course_credits']
            }
          ]
        },
        {
          model: SemesterResult,
          attributes: ['semester_average', 'semester_credits_earned', 'semester_decision']
        }
      ]
    });

    if (!semester) {
      throw new Error('Semester not found');
    }

    // Calculer les crédits totaux du semestre
    const totalCredits = semester.TeachingUnits.reduce((sum, unit) => {
      return sum + (unit.unit_credits || 0);
    }, 0);

    // Comparer avec les crédits déclarés
    const creditsMatch = totalCredits === semester.semester_credits;

    // Statistiques des résultats
    const results = semester.SemesterResults || [];
    const totalStudents = results.length;

    let successRate = 0;
    let averageScore = 0;
    let totalCreditsEarned = 0;

    if (totalStudents > 0) {
      const successfulStudents = results.filter(result => 
        result.semester_decision === 'Admitted' || result.semester_decision === 'Admitted with compensation'
      ).length;

      successRate = (successfulStudents / totalStudents) * 100;
      averageScore = results.reduce((sum, result) => sum + parseFloat(result.semester_average || 0), 0) / totalStudents;
      totalCreditsEarned = results.reduce((sum, result) => sum + (result.semester_credits_earned || 0), 0);
    }

    // Distribution des décisions
    const decisionDistribution = results.reduce((acc, result) => {
      const decision = result.semester_decision || 'Unknown';
      acc[decision] = (acc[decision] || 0) + 1;
      return acc;
    }, {});

    return {
      semester: {
        semester_id: semesterId,
        semester_name: semester.semester_name,
        semester_number: semester.semester_number,
        academic_year: semester.semester_academic_year
      },
      credits: {
        declared: semester.semester_credits,
        calculated: totalCredits,
        match: creditsMatch,
        difference: Math.abs(semester.semester_credits - totalCredits)
      },
      students: {
        total: totalStudents,
        success_rate: parseFloat(successRate.toFixed(2)),
        average_score: parseFloat(averageScore.toFixed(2)),
        total_credits_earned: totalCreditsEarned
      },
      decision_distribution: decisionDistribution,
      teaching_units: semester.TeachingUnits.length
    };
  }

  async validateSemesterNumber(semesterNumber, specializationId) {
    const specialization = await Specialization.findByPk(specializationId, {
      include: [{
        model: Program,
        attributes: ['program_level']
      }]
    });

    if (!specialization) {
      throw new Error('Specialization not found');
    }

    const programLevel = specialization.Program.program_level;
    let maxSemesters;

    switch (programLevel) {
      case 'Bachelor':
        maxSemesters = 6; // 3 ans * 2 semestres
        break;
      case 'Master':
        maxSemesters = 4; // 2 ans * 2 semestres
        break;
      case 'PhD':
        maxSemesters = 6; // 3 ans * 2 semestres
        break;
      default:
        maxSemesters = 6;
    }

    if (semesterNumber < 1 || semesterNumber > maxSemesters) {
      throw new Error(`Semester number must be between 1 and ${maxSemesters} for ${programLevel} programs`);
    }

    return true;
  }

  generateSemesterName(semesterNumber, academicYear) {
    const semesterType = semesterNumber % 2 === 1 ? 'Automne' : 'Printemps';
    return `S${semesterNumber} - ${semesterType} ${academicYear}`;
  }

  async getSemesterProgress(semesterId) {
    const semester = await this.getSemesterById(semesterId);
    if (!semester) {
      throw new Error('Semester not found');
    }

    const currentDate = new Date();
    const academicYear = semester.semester_academic_year;
    
    // Dates approximatives des semestres (à adapter selon le calendrier académique)
    const semesterDates = this.getSemesterDates(semester.semester_number, academicYear);
    
    const totalDays = (semesterDates.end - semesterDates.start) / (1000 * 60 * 60 * 24);
    const daysPassed = (currentDate - semesterDates.start) / (1000 * 60 * 60 * 24);
    
    let progress = (daysPassed / totalDays) * 100;
    progress = Math.max(0, Math.min(100, progress)); // Limiter entre 0% et 100%

    const status = this.getSemesterStatus(semesterDates, currentDate);

    return {
      semester_id: semesterId,
      semester_name: semester.semester_name,
      progress: parseFloat(progress.toFixed(1)),
      status: status,
      dates: {
        start: semesterDates.start,
        end: semesterDates.end,
        current: currentDate
      },
      days: {
        total: Math.round(totalDays),
        passed: Math.round(daysPassed),
        remaining: Math.round(totalDays - daysPassed)
      }
    };
  }

  getSemesterDates(semesterNumber, academicYear) {
    const [startYear, endYear] = academicYear.split('-').map(Number);
    
    let startDate, endDate;

    if (semesterNumber === 1) {
      // Semestre 1 : Septembre à Janvier
      startDate = new Date(startYear, 8, 1); // Septembre
      endDate = new Date(startYear + 1, 0, 31); // Janvier
    } else {
      // Semestre 2 : Février à Juin
      startDate = new Date(startYear + 1, 1, 1); // Février
      endDate = new Date(startYear + 1, 5, 30); // Juin
    }

    return { start: startDate, end: endDate };
  }

  getSemesterStatus(semesterDates, currentDate) {
    if (currentDate < semesterDates.start) {
      return 'upcoming';
    } else if (currentDate > semesterDates.end) {
      return 'completed';
    } else {
      return 'ongoing';
    }
  }

  async searchSemesters(searchTerm, filters = {}) {
    if (!searchTerm || searchTerm.length < 2) {
      throw new Error('Search term must be at least 2 characters long');
    }

    const whereClause = {
      [Op.or]: [
        { semester_name: { [Op.like]: `%${searchTerm}%` } }
      ]
    };

    // Appliquer les filtres supplémentaires
    if (filters.semester_specialization) whereClause.semester_specialization = filters.semester_specialization;
    if (filters.semester_academic_year) whereClause.semester_academic_year = filters.semester_academic_year;

    return await Semester.findAll({
      where: whereClause,
      include: [
        {
          model: Specialization,
          include: [
            {
              model: Program,
              include: [
                {
                  model: University,
                  attributes: ['university_name', 'university_city']
                }
              ]
            }
          ]
        }
      ],
      limit: 50,
      order: [
        ['semester_academic_year', 'DESC'],
        ['semester_number', 'ASC']
      ]
    });
  }

  async bulkCreateSemesters(semestersData) {
    const transaction = await sequelize.transaction();
    
    try {
      const createdSemesters = [];
      
      for (const semesterData of semestersData) {
        // Validation pour chaque semestre
        const specialization = await Specialization.findByPk(semesterData.semester_specialization, { transaction });
        if (!specialization) {
          throw new Error(`Specialization not found for semester: ${semesterData.semester_specialization}`);
        }

        // Vérifier les doublons
        const existingSemester = await Semester.findOne({
          where: {
            semester_specialization: semesterData.semester_specialization,
            semester_number: semesterData.semester_number,
            semester_academic_year: semesterData.semester_academic_year
          },
          transaction
        });

        if (existingSemester) {
          throw new Error(`Semester already exists for specialization ${semesterData.semester_specialization}, number ${semesterData.semester_number}, year ${semesterData.semester_academic_year}`);
        }

        // Valider le numéro de semestre
        await this.validateSemesterNumber(semesterData.semester_number, semesterData.semester_specialization);

        // Générer le nom si non fourni
        if (!semesterData.semester_name) {
          semesterData.semester_name = this.generateSemesterName(semesterData.semester_number, semesterData.semester_academic_year);
        }

        const semester = await Semester.create(semesterData, { transaction });
        createdSemesters.push(semester);
      }

      await transaction.commit();
      return createdSemesters;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getSemestersWithLowPerformance(semesterId = null, threshold = 10) {
    const whereClause = {};
    if (semesterId) {
      whereClause.semester_id = semesterId;
    }

    const semesters = await Semester.findAll({
      where: whereClause,
      include: [
        {
          model: SemesterResult,
          attributes: ['semester_result_id', 'semester_average'],
          required: true
        },
        {
          model: Specialization,
          include: [
            {
              model: Program,
              attributes: ['program_name']
            }
          ]
        }
      ]
    });

    const lowPerformanceSemesters = semesters.filter(semester => {
      const results = semester.SemesterResults || [];
      if (results.length === 0) return false;

      const lowScores = results.filter(result => (result.semester_average || 0) < threshold).length;
      const lowPerformanceRate = (lowScores / results.length) * 100;

      return lowPerformanceRate > 30; // Plus de 30% d'étudiants en difficulté
    });

    return lowPerformanceSemesters.map(semester => ({
      semester_id: semester.semester_id,
      semester_name: semester.semester_name,
      academic_year: semester.semester_academic_year,
      specialization: semester.Specialization.specialization_name,
      program: semester.Specialization.Program.program_name,
      total_students: semester.SemesterResults.length,
      low_performance_count: semester.SemesterResults.filter(result => (result.semester_average || 0) < threshold).length,
      low_performance_rate: ((semester.SemesterResults.filter(result => (result.semester_average || 0) < threshold).length / semester.SemesterResults.length) * 100).toFixed(2)
    }));
  }
}

module.exports = new SemesterService();