const specializationService = require('../services/specializationService');

class SpecializationController {
  // Créer une spécialisation
  async createSpecialization(req, res) {
    try {
      const {
        specialization_program,
        specialization_code,
        specialization_name,
        specialization_duration_years,
        specialization_total_credits,
        specialization_description
      } = req.body;

      // Validation des champs requis
      if (!specialization_program || !specialization_code || !specialization_name) {
        return res.status(400).json({
          success: false,
          message: 'Le programme, le code et le nom de la spécialisation sont requis'
        });
      }

      // Vérifier si le code existe déjà
      const codeExists = await specializationService.checkCodeExists(specialization_code);
      if (codeExists) {
        return res.status(400).json({
          success: false,
          message: 'Ce code de spécialisation existe déjà'
        });
      }

      const specialization = await specializationService.createSpecialization({
        specialization_program,
        specialization_code,
        specialization_name,
        specialization_duration_years: specialization_duration_years || 3,
        specialization_total_credits: specialization_total_credits || 180,
        specialization_description: specialization_description || null
      });

      res.status(201).json({
        success: true,
        message: 'Spécialisation créée avec succès',
        data: specialization
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Récupérer toutes les spécialisations
  async getAllSpecializations(req, res) {
    try {
      const specializations = await specializationService.getAllSpecializations();
      
      res.status(200).json({
        success: true,
        data: specializations
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Récupérer une spécialisation par ID
  async getSpecializationById(req, res) {
    try {
      const { id } = req.params;
      
      const specialization = await specializationService.getSpecializationById(id);
      
      res.status(200).json({
        success: true,
        data: specialization
      });
    } catch (error) {
      if (error.message === 'Spécialisation non trouvée') {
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

  // Mettre à jour une spécialisation
  async updateSpecialization(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Vérifier si le code existe déjà (exclure l'ID actuel)
      if (updateData.specialization_code) {
        const codeExists = await specializationService.checkCodeExists(updateData.specialization_code, id);
        if (codeExists) {
          return res.status(400).json({
            success: false,
            message: 'Ce code de spécialisation existe déjà'
          });
        }
      }

      const specialization = await specializationService.updateSpecialization(id, updateData);
      
      res.status(200).json({
        success: true,
        message: 'Spécialisation mise à jour avec succès',
        data: specialization
      });
    } catch (error) {
      if (error.message === 'Spécialisation non trouvée') {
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

  // Supprimer une spécialisation
  async deleteSpecialization(req, res) {
    try {
      const { id } = req.params;
      
      const result = await specializationService.deleteSpecialization(id);
      
      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      if (error.message === 'Spécialisation non trouvée') {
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

  // Récupérer les spécialisations par programme
  async getSpecializationsByProgram(req, res) {
    try {
      const { programId } = req.params;
      
      const specializations = await specializationService.getSpecializationsByProgram(programId);
      
      res.status(200).json({
        success: true,
        data: specializations
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new SpecializationController();