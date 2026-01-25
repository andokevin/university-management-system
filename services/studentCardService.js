const { StudentCard, Student } = require('../models');
const { Op } = require('sequelize');

class StudentCardService {
  // Créer une nouvelle carte d'étudiant
  async createStudentCard(cardData) {
    try {
      const studentCard = await StudentCard.create(cardData);
      return studentCard;
    } catch (error) {
      throw new Error(`Erreur lors de la création de la carte étudiante: ${error.message}`);
    }
  }

  // Récupérer toutes les cartes étudiantes avec les informations de l'étudiant
  async getAllStudentCards() {
    try {
      const studentCards = await StudentCard.findAll({
        include: [
          {
            model: Student,
            attributes: ['student_id', 'first_name', 'last_name', 'student_code']
          }
        ],
        order: [['card_issue_date', 'DESC']]
      });
      return studentCards;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des cartes étudiantes: ${error.message}`);
    }
  }

  // Récupérer une carte étudiante par ID
  async getStudentCardById(cardId) {
    try {
      const studentCard = await StudentCard.findByPk(cardId, {
        include: [
          {
            model: Student,
            attributes: ['student_id', 'first_name', 'last_name', 'student_code', 'email', 'phone']
          }
        ]
      });

      if (!studentCard) {
        throw new Error('Carte étudiante non trouvée');
      }

      return studentCard;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération de la carte étudiante: ${error.message}`);
    }
  }

  // Récupérer les cartes par étudiant
  async getStudentCardsByStudent(studentId) {
    try {
      const studentCards = await StudentCard.findAll({
        where: { card_student: studentId },
        include: [
          {
            model: Student,
            attributes: ['student_id', 'first_name', 'last_name', 'student_code']
          }
        ],
        order: [['card_issue_date', 'DESC']]
      });
      return studentCards;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des cartes de l'étudiant: ${error.message}`);
    }
  }

  // Récupérer la carte active d'un étudiant
  async getActiveStudentCard(studentId) {
    try {
      const currentDate = new Date();
      
      const activeCard = await StudentCard.findOne({
        where: {
          card_student: studentId,
          card_status: 'active',
          card_issue_date: { [Op.lte]: currentDate },
          card_expiration_date: { [Op.gte]: currentDate }
        },
        include: [
          {
            model: Student,
            attributes: ['student_id', 'first_name', 'last_name', 'student_code', 'email', 'phone']
          }
        ]
      });

      return activeCard;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération de la carte active: ${error.message}`);
    }
  }

  // Mettre à jour une carte étudiante
  async updateStudentCard(cardId, updateData) {
    try {
      const studentCard = await StudentCard.findByPk(cardId);
      
      if (!studentCard) {
        throw new Error('Carte étudiante non trouvée');
      }

      await studentCard.update(updateData);
      return studentCard;
    } catch (error) {
      throw new Error(`Erreur lors de la mise à jour de la carte étudiante: ${error.message}`);
    }
  }

  // Supprimer une carte étudiante
  async deleteStudentCard(cardId) {
    try {
      const studentCard = await StudentCard.findByPk(cardId);
      
      if (!studentCard) {
        throw new Error('Carte étudiante non trouvée');
      }

      await studentCard.destroy();
      return { message: 'Carte étudiante supprimée avec succès' };
    } catch (error) {
      throw new Error(`Erreur lors de la suppression de la carte étudiante: ${error.message}`);
    }
  }

  // Changer le statut d'une carte
  async updateCardStatus(cardId, status) {
    try {
      const validStatuses = ['active', 'inactive', 'renewed', 'lost', 'stolen'];
      
      if (!validStatuses.includes(status)) {
        throw new Error('Statut invalide');
      }

      const studentCard = await StudentCard.findByPk(cardId);
      
      if (!studentCard) {
        throw new Error('Carte étudiante non trouvée');
      }

      await studentCard.update({ card_status: status });
      return studentCard;
    } catch (error) {
      throw new Error(`Erreur lors du changement de statut: ${error.message}`);
    }
  }

  // Renouveler une carte
  async renewStudentCard(cardId, newExpirationDate) {
    try {
      const studentCard = await StudentCard.findByPk(cardId);
      
      if (!studentCard) {
        throw new Error('Carte étudiante non trouvée');
      }

      // Marquer l'ancienne carte comme renouvelée
      await studentCard.update({ 
        card_status: 'renewed'
      });

      // Créer une nouvelle carte
      const newCardData = {
        card_student: studentCard.card_student,
        card_number: this.generateCardNumber(),
        card_issue_date: new Date(),
        card_expiration_date: newExpirationDate,
        card_status: 'active',
        request_type: 'renewal'
      };

      const newCard = await this.createStudentCard(newCardData);
      return newCard;
    } catch (error) {
      throw new Error(`Erreur lors du renouvellement de la carte: ${error.message}`);
    }
  }

  // Générer un numéro de carte unique
  generateCardNumber() {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `CARD-${timestamp}-${random}`;
  }

  // Vérifier si une carte est expirée
  async checkCardExpiration(cardId) {
    try {
      const studentCard = await StudentCard.findByPk(cardId);
      
      if (!studentCard) {
        throw new Error('Carte étudiante non trouvée');
      }

      const currentDate = new Date();
      const isExpired = currentDate > new Date(studentCard.card_expiration_date);
      
      return {
        card: studentCard,
        isExpired,
        daysUntilExpiration: Math.ceil((new Date(studentCard.card_expiration_date) - currentDate) / (1000 * 60 * 60 * 24))
      };
    } catch (error) {
      throw new Error(`Erreur lors de la vérification d'expiration: ${error.message}`);
    }
  }

  // Récupérer les cartes expirées ou sur le point d'expirer
  async getExpiringCards(daysThreshold = 30) {
    try {
      const currentDate = new Date();
      const thresholdDate = new Date();
      thresholdDate.setDate(currentDate.getDate() + daysThreshold);

      const expiringCards = await StudentCard.findAll({
        where: {
          card_status: 'active',
          card_expiration_date: {
            [Op.between]: [currentDate, thresholdDate]
          }
        },
        include: [
          {
            model: Student,
            attributes: ['student_id', 'first_name', 'last_name', 'student_code', 'email']
          }
        ],
        order: [['card_expiration_date', 'ASC']]
      });

      return expiringCards;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des cartes expirantes: ${error.message}`);
    }
  }
}

module.exports = new StudentCardService();