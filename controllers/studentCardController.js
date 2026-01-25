const studentCardService = require('../services/studentCard.service');

class StudentCardController {
  // Créer une carte étudiante
  async createStudentCard(req, res) {
    try {
      const {
        card_student,
        card_number,
        card_qr_code,
        card_issue_date,
        card_expiration_date,
        card_status,
        request_type
      } = req.body;

      // Validation des champs requis
      if (!card_student || !card_issue_date || !card_expiration_date) {
        return res.status(400).json({
          success: false,
          message: 'L\'étudiant, la date d\'émission et la date d\'expiration sont requis'
        });
      }

      const studentCard = await studentCardService.createStudentCard({
        card_student,
        card_number: card_number || studentCardService.generateCardNumber(),
        card_qr_code: card_qr_code || null,
        card_issue_date,
        card_expiration_date,
        card_status: card_status || 'active',
        request_type: request_type || 'creation'
      });

      res.status(201).json({
        success: true,
        message: 'Carte étudiante créée avec succès',
        data: studentCard
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Récupérer toutes les cartes étudiantes
  async getAllStudentCards(req, res) {
    try {
      const studentCards = await studentCardService.getAllStudentCards();
      
      res.status(200).json({
        success: true,
        data: studentCards
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Récupérer une carte étudiante par ID
  async getStudentCardById(req, res) {
    try {
      const { id } = req.params;
      
      const studentCard = await studentCardService.getStudentCardById(id);
      
      res.status(200).json({
        success: true,
        data: studentCard
      });
    } catch (error) {
      if (error.message === 'Carte étudiante non trouvée') {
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

  // Récupérer les cartes d'un étudiant
  async getStudentCardsByStudent(req, res) {
    try {
      const { studentId } = req.params;
      
      const studentCards = await studentCardService.getStudentCardsByStudent(studentId);
      
      res.status(200).json({
        success: true,
        data: studentCards
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Récupérer la carte active d'un étudiant
  async getActiveStudentCard(req, res) {
    try {
      const { studentId } = req.params;
      
      const activeCard = await studentCardService.getActiveStudentCard(studentId);
      
      if (!activeCard) {
        return res.status(404).json({
          success: false,
          message: 'Aucune carte active trouvée pour cet étudiant'
        });
      }

      res.status(200).json({
        success: true,
        data: activeCard
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Mettre à jour une carte étudiante
  async updateStudentCard(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const studentCard = await studentCardService.updateStudentCard(id, updateData);
      
      res.status(200).json({
        success: true,
        message: 'Carte étudiante mise à jour avec succès',
        data: studentCard
      });
    } catch (error) {
      if (error.message === 'Carte étudiante non trouvée') {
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

  // Supprimer une carte étudiante
  async deleteStudentCard(req, res) {
    try {
      const { id } = req.params;
      
      const result = await studentCardService.deleteStudentCard(id);
      
      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      if (error.message === 'Carte étudiante non trouvée') {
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

  // Changer le statut d'une carte
  async updateCardStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Le statut est requis'
        });
      }

      const studentCard = await studentCardService.updateCardStatus(id, status);
      
      res.status(200).json({
        success: true,
        message: 'Statut de la carte mis à jour avec succès',
        data: studentCard
      });
    } catch (error) {
      if (error.message === 'Carte étudiante non trouvée') {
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

  // Renouveler une carte
  async renewStudentCard(req, res) {
    try {
      const { id } = req.params;
      const { expiration_date } = req.body;

      if (!expiration_date) {
        return res.status(400).json({
          success: false,
          message: 'La nouvelle date d\'expiration est requise'
        });
      }

      const newCard = await studentCardService.renewStudentCard(id, expiration_date);
      
      res.status(200).json({
        success: true,
        message: 'Carte renouvelée avec succès',
        data: newCard
      });
    } catch (error) {
      if (error.message === 'Carte étudiante non trouvée') {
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

  // Vérifier l'expiration d'une carte
  async checkCardExpiration(req, res) {
    try {
      const { id } = req.params;
      
      const expirationInfo = await studentCardService.checkCardExpiration(id);
      
      res.status(200).json({
        success: true,
        data: expirationInfo
      });
    } catch (error) {
      if (error.message === 'Carte étudiante non trouvée') {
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

  // Récupérer les cartes expirantes
  async getExpiringCards(req, res) {
    try {
      const { days = 30 } = req.query;
      
      const expiringCards = await studentCardService.getExpiringCards(parseInt(days));
      
      res.status(200).json({
        success: true,
        data: expiringCards
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new StudentCardController();