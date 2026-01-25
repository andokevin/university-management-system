const { AnnualResult, StudentRegistration, Student, Person, Specialization, Program, University, Sequelize } = require('../models');
const { Op } = Sequelize;

class AnnualResultService {
  async getAllAnnualResults(filters = {}) {
    const whereClause = {};
    
    // Filtres optionnels
    if (filters.academic_year) whereClause.academic_year = filters.academic_year;
    if (filters.board_decision) whereClause.board_decision = filters.board_decision;
    if (filters.honors) whereClause.honors = filters.honors;

    return await AnnualResult.findAll({
      where: whereClause,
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
            },
            {
              model: Specialization,
              include: [{
                model: Program,
                attributes: ['program_name', 'level']
              }]
            }
          ]
        }
      ],
      order: [
        ['academic_year', 'DESC'],
        ['annual_average', 'DESC']
      ]
    });
  }

  async getAnnualResultById(resultId) {
    return await AnnualResult.findByPk(resultId, {
      include: [
        {
          model: StudentRegistration,
          include: [
            {
              model: Student,
              include: [
                {
                  model: Person,
                  attributes: ['first_name', 'last_name', 'national_id']
                },
                {
                  model: University,
                  attributes: ['university_name', 'university_code']
                }
              ]
            },
            {
              model: Specialization,
              include: [
                {
                  model: Program,
                  attributes: ['program_name', 'program_code', 'level']
                }
              ]
            }
          ]
        }
      ]
    });
  }

  async createAnnualResult(resultData) {
    // Vérifier si un résultat annuel existe déjà pour cette inscription et année
    const existingResult = await AnnualResult.findOne({
      where: {
        registration_id: resultData.registration_id,
        academic_year: resultData.academic_year
      }
    });

    if (existingResult) {
      throw new Error('Annual result already exists for this registration and academic year');
    }

    // Valider les données
    this.validateAnnualResultData(resultData);

    return await AnnualResult.create(resultData);
  }

  async updateAnnualResult(resultId, resultData) {
    const annualResult = await AnnualResult.findByPk(resultId);
    if (!annualResult) {
      throw new Error('Annual result not found');
    }

    // Vérifier les doublons (sauf pour le résultat actuel)
    if (resultData.registration_id && resultData.academic_year) {
      const existingResult = await AnnualResult.findOne({
        where: {
          registration_id: resultData.registration_id,
          academic_year: resultData.academic_year,
          annual_result_id: { [Op.ne]: resultId }
        }
      });

      if (existingResult) {
        throw new Error('Annual result already exists for this registration and academic year');
      }
    }

    // Valider les données
    this.validateAnnualResultData({ ...annualResult.toJSON(), ...resultData });

    return await annualResult.update(resultData);
  }

  async deleteAnnualResult(resultId) {
    const annualResult = await AnnualResult.findByPk(resultId);
    if (!annualResult) {
      throw new Error('Annual result not found');
    }

    return await annualResult.destroy();
  }

  async getAnnualResultsByRegistration(registrationId) {
    return await AnnualResult.findAll({
      where: { registration_id: registrationId },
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
            },
            {
              model: Specialization,
              include: [{
                model: Program,
                attributes: ['program_name']
              }]
            }
          ]
        }
      ],
      order: [['academic_year', 'DESC']]
    });
  }

  async getAnnualResultsByStudent(studentId) {
    return await AnnualResult.findAll({
      include: [
        {
          model: StudentRegistration,
          where: { student_id: studentId },
          include: [
            {
              model: Specialization,
              include: [{
              model: Program,
                attributes: ['program_name', 'level']
              }]
            }
          ]
        }
      ],
      order: [['academic_year', 'DESC']]
    });
  }

  async getAnnualResultsByAcademicYear(academicYear, universityId = null) {
    const includeOptions = [
      {
        model: StudentRegistration,
        include: [
          {
            model: Student,
            include: [{
              model: Person,
              attributes: ['first_name', 'last_name']
            }]
          },
          {
            model: Specialization,
            include: [{
              model: Program,
              attributes: ['program_name', 'level']
            }]
          }
        ]
      }
    ];

    // Filtrer par université si spécifié
    if (universityId) {
      includeOptions[0].include[0].where = { student_university_id: universityId };
    }

    return await AnnualResult.findAll({
      where: { academic_year: academicYear },
      include: includeOptions,
      order: [['annual_average', 'DESC']]
    });
  }

  async calculateAnnualResult(registrationId, academicYear) {
    const registration = await StudentRegistration.findByPk(registrationId, {
      include: [
        {
          model: Grade,
          include: ['Course']
        },
        {
          model: SemesterResult,
          where: { 
            academic_year: academicYear 
          }
        }
      ]
    });

    if (!registration) {
      throw new Error('Student registration not found');
    }

    // Calculer la moyenne annuelle à partir des résultats semestriels
    const semesterResults = registration.SemesterResults;
    if (!semesterResults || semesterResults.length === 0) {
      throw new Error('No semester results found for calculation');
    }

    const totalAverage = semesterResults.reduce((sum, semester) => 
      sum + parseFloat(semester.semester_average || 0), 0
    ) / semesterResults.length;

    const totalCredits = semesterResults.reduce((sum, semester) => 
      sum + (semester.semester_credits_earned || 0), 0
    );

    // Déterminer la décision du jury
    const boardDecision = this.calculateBoardDecision(totalAverage, totalCredits);
    
    // Déterminer les mentions
    const honors = this.calculateHonors(totalAverage);

    return {
      annual_average: parseFloat(totalAverage.toFixed(2)),
      annual_credits_earned: totalCredits,
      board_decision: boardDecision,
      honors: honors,
      academic_year: academicYear
    };
  }

  async createOrUpdateAnnualResult(registrationId, academicYear) {
    const calculatedResult = await this.calculateAnnualResult(registrationId, academicYear);
    
    const existingResult = await AnnualResult.findOne({
      where: {
        registration_id: registrationId,
        academic_year: academicYear
      }
    });

    if (existingResult) {
      return await existingResult.update(calculatedResult);
    } else {
      return await AnnualResult.create({
        registration_id: registrationId,
        ...calculatedResult
      });
    }
  }

  async getClassRanking(academicYear, specializationId = null) {
    const whereClause = { academic_year: academicYear };
    const includeOptions = [
      {
        model: StudentRegistration,
        include: [
          {
            model: Student,
            include: [{
              model: Person,
              attributes: ['first_name', 'last_name']
            }]
          },
          {
            model: Specialization,
            include: [{
              model: Program,
              attributes: ['program_name', 'level']
            }]
          }
        ]
      }
    ];

    if (specializationId) {
      includeOptions[0].where = { specialization_id: specializationId };
    }

    const results = await AnnualResult.findAll({
      where: whereClause,
      include: includeOptions,
      order: [['annual_average', 'DESC']]
    });

    // Ajouter le classement
    return results.map((result, index) => ({
      ...result.toJSON(),
      annual_ranking: index + 1
    }));
  }

  async updateClassRanking(academicYear, specializationId = null) {
    const rankedResults = await this.getClassRanking(academicYear, specializationId);
    
    const updatePromises = rankedResults.map((result, index) =>
      AnnualResult.update(
        { annual_ranking: index + 1 },
        { where: { annual_result_id: result.annual_result_id } }
      )
    );

    await Promise.all(updatePromises);
    return rankedResults;
  }

  async getAnnualStats(academicYear, universityId = null) {
    const whereClause = { academic_year: academicYear };
    const includeOptions = [
      {
        model: StudentRegistration,
        include: [
          {
            model: Student,
            where: universityId ? { student_university_id: universityId } : {}
          },
          {
            model: Specialization,
            include: [{
              model: Program,
              attributes: ['program_name', 'level']
            }]
          }
        ]
      }
    ];

    const results = await AnnualResult.findAll({
      where: whereClause,
      include: includeOptions
    });

    const totalStudents = results.length;
    const admittedStudents = results.filter(r => r.board_decision === 'Admitted').length;
    const repeatStudents = results.filter(r => r.board_decision === 'Repeat').length;
    const deferredStudents = results.filter(r => r.board_decision === 'Deferred').length;

    const averageScore = results.reduce((sum, r) => sum + parseFloat(r.annual_average || 0), 0) / totalStudents;
    const totalCredits = results.reduce((sum, r) => sum + (r.annual_credits_earned || 0), 0);

    const honorsStats = {
      satisfactory: results.filter(r => r.honors === 'Satisfactory').length,
      fair: results.filter(r => r.honors === 'Fair').length,
      good: results.filter(r => r.honors === 'Good').length,
      very_good: results.filter(r => r.honors === 'Very Good').length
    };

    return {
      academic_year: academicYear,
      total_students: totalStudents,
      success_rate: totalStudents > 0 ? (admittedStudents / totalStudents * 100).toFixed(2) : 0,
      decisions: {
        admitted: admittedStudents,
        repeat: repeatStudents,
        deferred: deferredStudents,
        expelled: results.filter(r => r.board_decision === 'Expelled').length,
        conditional_pass: results.filter(r => r.board_decision === 'Conditional Pass').length
      },
      honors: honorsStats,
      averages: {
        overall: parseFloat(averageScore.toFixed(2)),
        total_credits: totalCredits
      }
    };
  }

  // Méthodes de validation et calcul
  validateAnnualResultData(data) {
    if (data.annual_average && (data.annual_average < 0 || data.annual_average > 20)) {
      throw new Error('Annual average must be between 0 and 20');
    }

    if (data.annual_credits_earned && data.annual_credits_earned < 0) {
      throw new Error('Annual credits earned cannot be negative');
    }

    const validDecisions = ['Admitted', 'Repeat', 'Deferred', 'Expelled', 'Conditional Pass'];
    if (data.board_decision && !validDecisions.includes(data.board_decision)) {
      throw new Error(`Board decision must be one of: ${validDecisions.join(', ')}`);
    }

    const validHonors = ['Satisfactory', 'Fair', 'Good', 'Very Good'];
    if (data.honors && !validHonors.includes(data.honors)) {
      throw new Error(`Honors must be one of: ${validHonors.join(', ')}`);
    }
  }

  calculateBoardDecision(average, credits) {
    if (average >= 10 && credits >= 45) {
      return 'Admitted';
    } else if (average >= 8 && average < 10) {
      return 'Conditional Pass';
    } else if (average >= 6 && average < 8) {
      return 'Repeat';
    } else {
      return 'Deferred';
    }
  }

  calculateHonors(average) {
    if (average >= 16) return 'Very Good';
    if (average >= 14) return 'Good';
    if (average >= 12) return 'Fair';
    return 'Satisfactory';
  }
}

module.exports = new AnnualResultService();