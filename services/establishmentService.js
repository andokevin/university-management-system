const Establishment = require('../models/Establishment');

const establishmentService = {
  // Créer un nouvel établissement
  async createEstablishment(establishmentData) {
    try {
      const establishment = await Establishment.create(establishmentData);
      return establishment;
    } catch (error) {
      throw new Error(`Erreur lors de la création de l'établissement: ${error.message}`);
    }
  },

  // Récupérer tous les établissements
  async getAllEstablishments() {
    try {
      const establishments = await Establishment.findAll();
      return establishments;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des établissements: ${error.message}`);
    }
  },

  // Récupérer un établissement par son ID
  async getEstablishmentById(establishment_id) {
    try {
      const establishment = await Establishment.findByPk(establishment_id);
      if (!establishment) {
        throw new Error('Établissement non trouvé');
      }
      return establishment;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération de l'établissement: ${error.message}`);
    }
  },

  // Récupérer un établissement par son code
  async getEstablishmentByCode(establishment_code) {
    try {
      const establishment = await Establishment.findOne({ 
        where: { establishment_code: establishment_code } 
      });
      if (!establishment) {
        throw new Error('Établissement non trouvé');
      }
      return establishment;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération de l'établissement: ${error.message}`);
    }
  },

  // Mettre à jour un établissement
  async updateEstablishment(establishment_id, updateData) {
    try {
      const establishment = await Establishment.findByPk(establishment_id);
      if (!establishment) {
        throw new Error('Établissement non trouvé');
      }

      await establishment.update(updateData);
      return establishment;
    } catch (error) {
      throw new Error(`Erreur lors de la mise à jour de l'établissement: ${error.message}`);
    }
  },

  // Supprimer un établissement
  async deleteEstablishment(establishment_id) {
    try {
      const establishment = await Establishment.findByPk(establishment_id);
      if (!establishment) {
        throw new Error('Établissement non trouvé');
      }

      await establishment.destroy();
      return { message: 'Établissement supprimé avec succès' };
    } catch (error) {
      throw new Error(`Erreur lors de la suppression de l'établissement: ${error.message}`);
    }
  },

  // Récupérer les établissements par université
  async getEstablishmentsByUniversity(university_id) {
    try {
      const establishments = await Establishment.findAll({
        where: { establishment_university_id: university_id }
      });
      return establishments;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des établissements par université: ${error.message}`);
    }
  },

  // Récupérer les établissements par type
  async getEstablishmentsByType(establishment_type) {
    try {
      const establishments = await Establishment.findAll({
        where: { establishment_type: establishment_type }
      });
      return establishments;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des établissements par type: ${error.message}`);
    }
  }
};

module.exports = establishmentService;