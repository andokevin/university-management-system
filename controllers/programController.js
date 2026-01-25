const programService = require('../services/programService');

class ProgramController {
  // GET /api/programs - Récupérer tous les programmes
  async getAllPrograms(req, res) {
    try {
      const filters = {
        program_university_id: req.query.university_id,
        program_level: req.query.level,
        program_field: req.query.field
      };

      // Nettoyer les filtres undefined
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const programs = await programService.getAllPrograms(filters);
      
      res.json({
        success: true,
        data: programs,
        count: programs.length,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/programs/:id - Récupérer un programme par ID
  async getProgramById(req, res) {
    try {
      const program = await programService.getProgramById(req.params.id);
      
      if (!program) {
        return res.status(404).json({
          success: false,
          error: 'Program not found'
        });
      }

      res.json({
        success: true,
        data: program
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/programs - Créer un nouveau programme
  async createProgram(req, res) {
    try {
      const programData = {
        program_university_id: req.body.university_id,
        program_code: req.body.code,
        program_name: req.body.name,
        program_level: req.body.level,
        program_field: req.body.field,
        program_description: req.body.description
      };

      // Validation des données requises
      if (!programData.program_university_id || !programData.program_code || 
          !programData.program_name || !programData.program_level) {
        return res.status(400).json({
          success: false,
          error: 'university_id, code, name, and level are required'
        });
      }

      const program = await programService.createProgram(programData);
      
      res.status(201).json({
        success: true,
        message: 'Program created successfully',
        data: program
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // PUT /api/programs/:id - Mettre à jour un programme
  async updateProgram(req, res) {
    try {
      const programData = { ...req.body };
      delete programData.program_id; // Empêcher la modification de l'ID

      const program = await programService.updateProgram(req.params.id, programData);
      
      res.json({
        success: true,
        message: 'Program updated successfully',
        data: program
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // DELETE /api/programs/:id - Supprimer un programme
  async deleteProgram(req, res) {
    try {
      await programService.deleteProgram(req.params.id);
      
      res.json({
        success: true,
        message: 'Program deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/programs/university/:universityId - Récupérer les programmes d'une université
  async getProgramsByUniversity(req, res) {
    try {
      const filters = {
        program_level: req.query.level,
        program_field: req.query.field
      };

      const programs = await programService.getProgramsByUniversity(req.params.universityId, filters);
      
      res.json({
        success: true,
        data: programs,
        count: programs.length,
        university_id: req.params.universityId,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/programs/level/:level - Récupérer les programmes par niveau
  async getProgramsByLevel(req, res) {
    try {
      const universityId = req.query.university_id;
      const programs = await programService.getProgramsByLevel(req.params.level, universityId);
      
      res.json({
        success: true,
        data: programs,
        count: programs.length,
        level: req.params.level,
        filters: universityId ? { university_id: universityId } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/programs/:id/students - Récupérer les étudiants d'un programme
  async getProgramWithStudents(req, res) {
    try {
      const programWithStudents = await programService.getProgramWithStudents(req.params.id);
      
      res.json({
        success: true,
        data: programWithStudents
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/programs/:id/stats - Récupérer les statistiques d'un programme
  async getProgramStats(req, res) {
    try {
      const stats = await programService.getProgramStats(req.params.id);
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/programs/search/:term - Rechercher des programmes
  async searchPrograms(req, res) {
    try {
      const { term } = req.params;
      const filters = {
        program_university_id: req.query.university_id,
        program_level: req.query.level
      };
      
      if (!term || term.length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Search term must be at least 2 characters long'
        });
      }

      const programs = await programService.searchPrograms(term, filters);
      
      res.json({
        success: true,
        data: programs,
        count: programs.length,
        searchTerm: term
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/programs/summary/overview - Récupérer le résumé des programmes
  async getProgramsSummary(req, res) {
    try {
      const universityId = req.query.university_id;
      const summary = await programService.getProgramsSummary(universityId);
      
      res.json({
        success: true,
        data: summary
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/programs/:id/duplicate - Dupliquer un programme
  async duplicateProgram(req, res) {
    try {
      const { target_university_id } = req.body;
      const newProgram = await programService.duplicateProgram(req.params.id, target_university_id);
      
      res.json({
        success: true,
        message: 'Program duplicated successfully',
        data: newProgram
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/programs/field/:field - Récupérer les programmes par domaine
  async getProgramsByField(req, res) {
    try {
      const universityId = req.query.university_id;
      const programs = await programService.getProgramsByField(req.params.field, universityId);
      
      res.json({
        success: true,
        data: programs,
        count: programs.length,
        field: req.params.field,
        filters: universityId ? { university_id: universityId } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/programs/:id/validate - Valider la structure d'un programme
  async validateProgramStructure(req, res) {
    try {
      const validationResults = await programService.validateProgramStructure(req.params.id);
      
      res.json({
        success: true,
        data: validationResults
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new ProgramController();