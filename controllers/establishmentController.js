const establishmentService = require('../services/establishmentService');

const establishmentController = {
  // Créer un établissement
  async createEstablishment(req, res) {
    try {
      const establishment = await establishmentService.createEstablishment(req.body);
      res.status(201).json({
        success: true,
        message: 'Établissement créé avec succès',
        data: establishment
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Récupérer tous les établissements
  async getAllEstablishments(req, res) {
    try {
      const establishments = await establishmentService.getAllEstablishments();
      res.status(200).json({
        success: true,
        data: establishments
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Récupérer un établissement par ID
  async getEstablishmentById(req, res) {
    try {
      const { id } = req.params;
      const establishment = await establishmentService.getEstablishmentById(id);
      res.status(200).json({
        success: true,
        data: establishment
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message
      });
    }
  },

  // Récupérer un établissement par code
  async getEstablishmentByCode(req, res) {
    try {
      const { code } = req.params;
      const establishment = await establishmentService.getEstablishmentByCode(code);
      res.status(200).json({
        success: true,
        data: establishment
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message
      });
    }
  },

  // Mettre à jour un établissement
  async updateEstablishment(req, res) {
    try {
      const { id } = req.params;
      const establishment = await establishmentService.updateEstablishment(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Établissement mis à jour avec succès',
        data: establishment
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Supprimer un établissement
  async deleteEstablishment(req, res) {
    try {
      const { id } = req.params;
      const result = await establishmentService.deleteEstablishment(id);
      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Récupérer les établissements par université
  async getEstablishmentsByUniversity(req, res) {
    try {
      const { universityId } = req.params;
      const establishments = await establishmentService.getEstablishmentsByUniversity(universityId);
      res.status(200).json({
        success: true,
        data: establishments
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Récupérer les établissements par type
  async getEstablishmentsByType(req, res) {
    try {
      const { type } = req.params;
      const establishments = await establishmentService.getEstablishmentsByType(type);
      res.status(200).json({
        success: true,
        data: establishments
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
};

module.exports = establishmentController;