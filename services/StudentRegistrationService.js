const { StudentRegistration, Student, Specialization, Grade, SemesterResult, AnnualResult } = require('../models');
const { Op } = require('sequelize');

class StudentRegistrationService {
  // Créer une nouvelle inscription étudiante
  async createStudentRegistration(registrationData) {
    try {
      // Vérifier si l'étudiant est déjà inscrit pour cette année académique et spécialisation
      const existingRegistration = await StudentRegistration.findOne({
        where: {
          student_id: registrationData.student_id,
          specialization_id: registrationData.specialization_id,
          academic_year: registrationData.academic_year
        }
      });

      if (existingRegistration) {
        throw new Error('L\'étudiant est déjà inscrit dans cette spécialisation pour cette année académique');
      }

      const registration = await StudentRegistration.create(registrationData);
      return registration;
    } catch (error) {
      throw new Error(`Erreur lors de la création de l'inscription: ${error.message}`);
    }
  }

  // Récupérer toutes les inscriptions
  async getAllStudentRegistrations() {
    try {
      const registrations = await StudentRegistration.findAll({
        include: [
          {
            model: Student,
            attributes: ['student_id', 'first_name', 'last_name', 'student_code', 'email']
          },
          {
            model: Specialization,
            attributes: ['specialization_id', 'specialization_name', 'specialization_code']
          }
        ],
        order: [['academic_year', 'DESC'], ['registration_date', 'DESC']]
      });
      return registrations;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des inscriptions: ${error.message}`);
    }
  }

  // Récupérer une inscription par ID
  async getStudentRegistrationById(registrationId) {
    try {
      const registration = await StudentRegistration.findByPk(registrationId, {
        include: [
          {
            model: Student,
            attributes: ['student_id', 'first_name', 'last_name', 'student_code', 'email', 'phone', 'date_of_birth']
          },
          {
            model: Specialization,
            attributes: ['specialization_id', 'specialization_name', 'specialization_code', 'specialization_duration_years']
          },
          {
            model: Grade,
            attributes: ['grade_id', 'course_id', 'grade_value', 'semester']
          },
          {
            model: SemesterResult,
            attributes: ['semester_result_id', 'semester', 'average', 'credits_earned']
          }
        ]
      });

      if (!registration) {
        throw new Error('Inscription non trouvée');
      }

      return registration;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération de l'inscription: ${error.message}`);
    }
  }

  // Récupérer les inscriptions d'un étudiant
  async getStudentRegistrationsByStudent(studentId) {
    try {
      const registrations = await StudentRegistration.findAll({
        where: { student_id: studentId },
        include: [
          {
            model: Specialization,
            attributes: ['specialization_id', 'specialization_name', 'specialization_code']
          },
          {
            model: Grade,
            attributes: ['grade_id', 'course_id', 'grade_value', 'semester']
          }
        ],
        order: [['academic_year', 'DESC']]
      });
      return registrations;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des inscriptions de l'étudiant: ${error.message}`);
    }
  }

  // Récupérer les inscriptions par spécialisation
  async getStudentRegistrationsBySpecialization(specializationId) {
    try {
      const registrations = await StudentRegistration.findAll({
        where: { specialization_id: specializationId },
        include: [
          {
            model: Student,
            attributes: ['student_id', 'first_name', 'last_name', 'student_code', 'email']
          }
        ],
        order: [['academic_year', 'DESC'], ['level', 'ASC']]
      });
      return registrations;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des inscriptions par spécialisation: ${error.message}`);
    }
  }

  // Récupérer les inscriptions par année académique
  async getStudentRegistrationsByAcademicYear(academicYear) {
    try {
      const registrations = await StudentRegistration.findAll({
        where: { academic_year: academicYear },
        include: [
          {
            model: Student,
            attributes: ['student_id', 'first_name', 'last_name', 'student_code']
          },
          {
            model: Specialization,
            attributes: ['specialization_id', 'specialization_name', 'specialization_code']
          }
        ],
        order: [['specialization_id', 'ASC'], ['level', 'ASC']]
      });
      return registrations;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des inscriptions par année académique: ${error.message}`);
    }
  }

  // Récupérer l'inscription actuelle d'un étudiant
  async getCurrentStudentRegistration(studentId) {
    try {
      // Trouver l'année académique la plus récente
      const currentYear = this.getCurrentAcademicYear();
      
      const registration = await StudentRegistration.findOne({
        where: {
          student_id: studentId,
          academic_year: currentYear
        },
        include: [
          {
            model: Specialization,
            attributes: ['specialization_id', 'specialization_name', 'specialization_code']
          },
          {
            model: Grade,
            attributes: ['grade_id', 'course_id', 'grade_value', 'semester']
          }
        ]
      });

      return registration;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération de l'inscription actuelle: ${error.message}`);
    }
  }

  // Mettre à jour une inscription
  async updateStudentRegistration(registrationId, updateData) {
    try {
      const registration = await StudentRegistration.findByPk(registrationId);
      
      if (!registration) {
        throw new Error('Inscription non trouvée');
      }

      await registration.update(updateData);
      return registration;
    } catch (error) {
      throw new Error(`Erreur lors de la mise à jour de l'inscription: ${error.message}`);
    }
  }

  // Supprimer une inscription
  async deleteStudentRegistration(registrationId) {
    try {
      const registration = await StudentRegistration.findByPk(registrationId);
      
      if (!registration) {
        throw new Error('Inscription non trouvée');
      }

      await registration.destroy();
      return { message: 'Inscription supprimée avec succès' };
    } catch (error) {
      throw new Error(`Erreur lors de la suppression de l'inscription: ${error.message}`);
    }
  }

  // Mettre à jour la moyenne générale et les crédits
  async updateAcademicProgress(registrationId, overallAverage, earnedCredits) {
    try {
      const registration = await StudentRegistration.findByPk(registrationId);
      
      if (!registration) {
        throw new Error('Inscription non trouvée');
      }

      await registration.update({
        overall_average: overallAverage,
        earned_credits: earnedCredits
      });

      return registration;
    } catch (error) {
      throw new Error(`Erreur lors de la mise à jour du progrès académique: ${error.message}`);
    }
  }

  // Changer le statut d'inscription
  async updateRegistrationStatus(registrationId, status) {
    try {
      const validStatuses = ['enrolled', 'repeating', 'transferred', 'dropped_out'];
      
      if (!validStatuses.includes(status)) {
        throw new Error('Statut d\'inscription invalide');
      }

      const registration = await StudentRegistration.findByPk(registrationId);
      
      if (!registration) {
        throw new Error('Inscription non trouvée');
      }

      await registration.update({ registration_status: status });
      return registration;
    } catch (error) {
      throw new Error(`Erreur lors du changement de statut: ${error.message}`);
    }
  }

  // Mettre à jour la décision du jury
  async updateBoardDecision(registrationId, decision) {
    try {
      const validDecisions = ['Admitted', 'Repeat', 'Deferred', 'Expelled', null];
      
      if (!validDecisions.includes(decision)) {
        throw new Error('Décision du jury invalide');
      }

      const registration = await StudentRegistration.findByPk(registrationId);
      
      if (!registration) {
        throw new Error('Inscription non trouvée');
      }

      await registration.update({ board_decision: decision });
      return registration;
    } catch (error) {
      throw new Error(`Erreur lors de la mise à jour de la décision du jury: ${error.message}`);
    }
  }

  // Obtenir les statistiques d'inscription
  async getRegistrationStats(academicYear = null) {
    try {
      const whereClause = academicYear ? { academic_year: academicYear } : {};
      
      const stats = await StudentRegistration.findAll({
        where: whereClause,
        attributes: [
          'level',
          'registration_status',
          'board_decision',
          [sequelize.fn('COUNT', sequelize.col('registration_id')), 'count']
        ],
        group: ['level', 'registration_status', 'board_decision'],
        raw: true
      });

      return stats;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des statistiques: ${error.message}`);
    }
  }

  // Obtenir l'année académique actuelle
  getCurrentAcademicYear() {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;
    
    // Si on est entre janvier et août, l'année académique est l'année précédente - année actuelle
    // Si on est entre septembre et décembre, l'année académique est l'année actuelle - année suivante
    if (currentMonth >= 9) {
      return `${currentYear}-${currentYear + 1}`;
    } else {
      return `${currentYear - 1}-${currentYear}`;
    }
  }

  // Promouvoir les étudiants (changer de niveau)
  async promoteStudents(registrationIds, newLevel) {
    try {
      const validLevels = ['L1', 'L2', 'L3', 'M1', 'M2', 'D1', 'D2', 'D3'];
      
      if (!validLevels.includes(newLevel)) {
        throw new Error('Niveau invalide');
      }

      const result = await StudentRegistration.update(
        { level: newLevel },
        {
          where: {
            registration_id: {
              [Op.in]: registrationIds
            }
          }
        }
      );

      return { message: `${result[0]} étudiants promus au niveau ${newLevel}` };
    } catch (error) {
      throw new Error(`Erreur lors de la promotion des étudiants: ${error.message}`);
    }
  }
}

module.exports = new StudentRegistrationService();