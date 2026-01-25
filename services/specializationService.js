const { Specialization, Program, Semester, StudentRegistration } = require('../models');

class SpecializationService {
  // Créer une nouvelle spécialisation
  async createSpecialization(specializationData) {
    try {
      const specialization = await Specialization.create(specializationData);
      return specialization;
    } catch (error) {
      throw new Error(`Erreur lors de la création de la spécialisation: ${error.message}`);
    }
  }

  // Récupérer toutes les spécialisations avec le programme associé
  async getAllSpecializations() {
    try {
      const specializations = await Specialization.findAll({
        include: [
          {
            model: Program,
            attributes: ['program_id', 'program_name']
          }
        ]
      });
      return specializations;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des spécialisations: ${error.message}`);
    }
  }

  // Récupérer une spécialisation par ID
  async getSpecializationById(specializationId) {
    try {
      const specialization = await Specialization.findByPk(specializationId, {
        include: [
          {
            model: Program,
            attributes: ['program_id', 'program_name']
          },
          {
            model: Semester,
            attributes: ['semester_id', 'semester_name']
          }
        ]
      });

      if (!specialization) {
        throw new Error('Spécialisation non trouvée');
      }

      return specialization;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération de la spécialisation: ${error.message}`);
    }
  }

  // Mettre à jour une spécialisation
  async updateSpecialization(specializationId, updateData) {
    try {
      const specialization = await Specialization.findByPk(specializationId);
      
      if (!specialization) {
        throw new Error('Spécialisation non trouvée');
      }

      await specialization.update(updateData);
      return specialization;
    } catch (error) {
      throw new Error(`Erreur lors de la mise à jour de la spécialisation: ${error.message}`);
    }
  }

  // Supprimer une spécialisation
  async deleteSpecialization(specializationId) {
    try {
      const specialization = await Specialization.findByPk(specializationId);
      
      if (!specialization) {
        throw new Error('Spécialisation non trouvée');
      }

      await specialization.destroy();
      return { message: 'Spécialisation supprimée avec succès' };
    } catch (error) {
      throw new Error(`Erreur lors de la suppression de la spécialisation: ${error.message}`);
    }
  }

  // Récupérer les spécialisations par programme
  async getSpecializationsByProgram(programId) {
    try {
      const specializations = await Specialization.findAll({
        where: { specialization_program: programId },
        include: [
          {
            model: Program,
            attributes: ['program_id', 'program_name']
          }
        ]
      });
      return specializations;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des spécialisations par programme: ${error.message}`);
    }
  }

  // Vérifier si le code de spécialisation existe déjà
  async checkCodeExists(specializationCode, excludeId = null) {
    try {
      const whereClause = { specialization_code: specializationCode };
      
      if (excludeId) {
        whereClause.specialization_id = { [Op.ne]: excludeId };
      }

      const specialization = await Specialization.findOne({ where: whereClause });
      return !!specialization;
    } catch (error) {
      throw new Error(`Erreur lors de la vérification du code: ${error.message}`);
    }
  }
}

module.exports = new SpecializationService();