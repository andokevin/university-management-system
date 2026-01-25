const teachingUnitService = require('../services/teachingUnit.service');

class TeachingUnitController {
  // Créer une unité d'enseignement
  async createTeachingUnit(req, res) {
    try {
      const {
        unit_semester,
        unit_code,
        unit_name,
        unit_credits,
        unit_type
      } = req.body;

      // Validation des champs requis
      if (!unit_semester || !unit_code || !unit_name) {
        return res.status(400).json({
          success: false,
          message: 'Le semestre, le code et le nom de l\'unité sont requis'
        });
      }

      const teachingUnit = await teachingUnitService.createTeachingUnit({
        unit_semester,
        unit_code,
        unit_name,
        unit_credits: unit_credits || 6,
        unit_type: unit_type || null
      });

      res.status(201).json({
        success: true,
        message: 'Unité d\'enseignement créée avec succès',
        data: teachingUnit
      });
    } catch (error) {
      if (error.message.includes('existe déjà')) {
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

  // Récupérer toutes les unités d'enseignement
  async getAllTeachingUnits(req, res) {
    try {
      const teachingUnits = await teachingUnitService.getAllTeachingUnits();
      
      res.status(200).json({
        success: true,
        data: teachingUnits
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Récupérer une unité d'enseignement par ID
  async getTeachingUnitById(req, res) {
    try {
      const { id } = req.params;
      
      const teachingUnit = await teachingUnitService.getTeachingUnitById(id);
      
      res.status(200).json({
        success: true,
        data: teachingUnit
      });
    } catch (error) {
      if (error.message === 'Unité d\'enseignement non trouvée') {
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

  // Récupérer les unités d'enseignement par semestre
  async getTeachingUnitsBySemester(req, res) {
    try {
      const { semesterId } = req.params;
      
      const teachingUnits = await teachingUnitService.getTeachingUnitsBySemester(semesterId);
      
      res.status(200).json({
        success: true,
        data: teachingUnits
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Récupérer les unités d'enseignement par type
  async getTeachingUnitsByType(req, res) {
    try {
      const { type } = req.params;
      
      const validTypes = ['Fundamental', 'Methodological', 'Transversal', 'Optional'];
      
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: 'Type d\'unité invalide'
        });
      }

      const teachingUnits = await teachingUnitService.getTeachingUnitsByType(type);
      
      res.status(200).json({
        success: true,
        data: teachingUnits
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Récupérer les unités d'enseignement avec leurs cours
  async getTeachingUnitsWithCourses(req, res) {
    try {
      const teachingUnits = await teachingUnitService.getTeachingUnitsWithCourses();
      
      res.status(200).json({
        success: true,
        data: teachingUnits
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Mettre à jour une unité d'enseignement
  async updateTeachingUnit(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const teachingUnit = await teachingUnitService.updateTeachingUnit(id, updateData);
      
      res.status(200).json({
        success: true,
        message: 'Unité d\'enseignement mise à jour avec succès',
        data: teachingUnit
      });
    } catch (error) {
      if (error.message === 'Unité d\'enseignement non trouvée') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      
      if (error.message.includes('existe déjà')) {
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

  // Supprimer une unité d'enseignement
  async deleteTeachingUnit(req, res) {
    try {
      const { id } = req.params;
      
      const result = await teachingUnitService.deleteTeachingUnit(id);
      
      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      if (error.message === 'Unité d\'enseignement non trouvée') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      
      if (error.message.includes('avec des cours associés')) {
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

  // Calculer les crédits d'une unité
  async calculateUnitCredits(req, res) {
    try {
      const { id } = req.params;
      
      const creditInfo = await teachingUnitService.calculateUnitCredits(id);
      
      res.status(200).json({
        success: true,
        message: 'Crédits calculés avec succès',
        data: creditInfo
      });
    } catch (error) {
      if (error.message === 'Unité d\'enseignement non trouvée') {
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

  // Rechercher des unités d'enseignement
  async searchTeachingUnits(req, res) {
    try {
      const searchCriteria = req.query;
      
      const teachingUnits = await teachingUnitService.searchTeachingUnits(searchCriteria);
      
      res.status(200).json({
        success: true,
        data: teachingUnits
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Obtenir les statistiques des unités d'enseignement
  async getTeachingUnitStats(req, res) {
    try {
      const stats = await teachingUnitService.getTeachingUnitStats();
      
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

  // Vérifier l'existence d'un code d'unité
  async checkUnitCodeExists(req, res) {
    try {
      const { code } = req.params;
      const { exclude_id } = req.query;
      
      if (!code) {
        return res.status(400).json({
          success: false,
          message: 'Le code est requis'
        });
      }

      const exists = await teachingUnitService.checkUnitCodeExists(code, exclude_id);
      
      res.status(200).json({
        success: true,
        data: { exists }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new TeachingUnitController();