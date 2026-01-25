const studentRegistrationService = require('../services/studentRegistration.service');

class StudentRegistrationController {
  // Créer une inscription
  async createStudentRegistration(req, res) {
    try {
      const {
        student_id,
        specialization_id,
        academic_year,
        level,
        registration_status,
        registration_date,
        overall_average,
        earned_credits,
        board_decision
      } = req.body;

      // Validation des champs requis
      if (!student_id || !specialization_id || !academic_year || !level || !registration_date) {
        return res.status(400).json({
          success: false,
          message: 'L\'étudiant, la spécialisation, l\'année académique, le niveau et la date d\'inscription sont requis'
        });
      }

      const registration = await studentRegistrationService.createStudentRegistration({
        student_id,
        specialization_id,
        academic_year,
        level,
        registration_status: registration_status || 'enrolled',
        registration_date,
        overall_average: overall_average || null,
        earned_credits: earned_credits || 0,
        board_decision: board_decision || null
      });

      res.status(201).json({
        success: true,
        message: 'Inscription créée avec succès',
        data: registration
      });
    } catch (error) {
      if (error.message.includes('déjà inscrit')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Récupérer toutes les inscriptions
  async getAllStudentRegistrations(req, res) {
    try {
      const registrations = await studentRegistrationService.getAllStudentRegistrations();
      
      res.status(200).json({
        success: true,
        data: registrations
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Récupérer une inscription par ID
  async getStudentRegistrationById(req, res) {
    try {
      const { id } = req.params;
      
      const registration = await studentRegistrationService.getStudentRegistrationById(id);
      
      res.status(200).json({
        success: true,
        data: registration
      });
    } catch (error) {
      if (error.message === 'Inscription non trouvée') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Récupérer les inscriptions d'un étudiant
  async getStudentRegistrationsByStudent(req, res) {
    try {
      const { studentId } = req.params;
      
      const registrations = await studentRegistrationService.getStudentRegistrationsByStudent(studentId);
      
      res.status(200).json({
        success: true,
        data: registrations
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Récupérer les inscriptions par spécialisation
  async getStudentRegistrationsBySpecialization(req, res) {
    try {
      const { specializationId } = req.params;
      
      const registrations = await studentRegistrationService.getStudentRegistrationsBySpecialization(specializationId);
      
      res.status(200).json({
        success: true,
        data: registrations
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Récupérer les inscriptions par année académique
  async getStudentRegistrationsByAcademicYear(req, res) {
    try {
      const { academicYear } = req.params;
      
      const registrations = await studentRegistrationService.getStudentRegistrationsByAcademicYear(academicYear);
      
      res.status(200).json({
        success: true,
        data: registrations
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Récupérer l'inscription actuelle d'un étudiant
  async getCurrentStudentRegistration(req, res) {
    try {
      const { studentId } = req.params;
      
      const registration = await studentRegistrationService.getCurrentStudentRegistration(studentId);
      
      if (!registration) {
        return res.status(404).json({
          success: false,
          message: 'Aucune inscription active trouvée pour cet étudiant'
        });
      }

      res.status(200).json({
        success: true,
        data: registration
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Mettre à jour une inscription
  async updateStudentRegistration(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const registration = await studentRegistrationService.updateStudentRegistration(id, updateData);
      
      res.status(200).json({
        success: true,
        message: 'Inscription mise à jour avec succès',
        data: registration
      });
    } catch (error) {
      if (error.message === 'Inscription non trouvée') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Supprimer une inscription
  async deleteStudentRegistration(req, res) {
    try {
      const { id } = req.params;
      
      const result = await studentRegistrationService.deleteStudentRegistration(id);
      
      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      if (error.message === 'Inscription non trouvée') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Mettre à jour le progrès académique
  async updateAcademicProgress(req, res) {
    try {
      const { id } = req.params;
      const { overall_average, earned_credits } = req.body;

      if (overall_average === undefined || earned_credits === undefined) {
        return res.status(400).json({
          success: false,
          message: 'La moyenne générale et les crédits obtenus sont requis'
        });
      }

      const registration = await studentRegistrationService.updateAcademicProgress(
        id, 
        parseFloat(overall_average), 
        parseInt(earned_credits)
      );
      
      res.status(200).json({
        success: true,
        message: 'Progrès académique mis à jour avec succès',
        data: registration
      });
    } catch (error) {
      if (error.message === 'Inscription non trouvée') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Changer le statut d'inscription
  async updateRegistrationStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Le statut est requis'
        });
      }

      const registration = await studentRegistrationService.updateRegistrationStatus(id, status);
      
      res.status(200).json({
        success: true,
        message: 'Statut d\'inscription mis à jour avec succès',
        data: registration
      });
    } catch (error) {
      if (error.message === 'Inscription non trouvée') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Mettre à jour la décision du jury
  async updateBoardDecision(req, res) {
    try {
      const { id } = req.params;
      const { decision } = req.body;

      const registration = await studentRegistrationService.updateBoardDecision(id, decision);
      
      res.status(200).json({
        success: true,
        message: 'Décision du jury mise à jour avec succès',
        data: registration
      });
    } catch (error) {
      if (error.message === 'Inscription non trouvée') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Obtenir les statistiques d'inscription
  async getRegistrationStats(req, res) {
    try {
      const { academic_year } = req.query;
      
      const stats = await studentRegistrationService.getRegistrationStats(academic_year);
      
      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Promouvoir les étudiants
  async promoteStudents(req, res) {
    try {
      const { registration_ids, new_level } = req.body;

      if (!registration_ids || !new_level) {
        return res.status(400).json({
          success: false,
          message: 'Les IDs d\'inscription et le nouveau niveau sont requis'
        });
      }

      const result = await studentRegistrationService.promoteStudents(registration_ids, new_level);
      
      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new StudentRegistrationController();