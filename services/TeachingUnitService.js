const { TeachingUnit, Semester, Course } = require('../models');
const { Op } = require('sequelize');

class TeachingUnitService {
  // Créer une nouvelle unité d'enseignement
  async createTeachingUnit(unitData) {
    try {
      // Vérifier si le code de l'unité existe déjà
      const existingUnit = await TeachingUnit.findOne({
        where: { unit_code: unitData.unit_code }
      });

      if (existingUnit) {
        throw new Error('Le code d\'unité d\'enseignement existe déjà');
      }

      const teachingUnit = await TeachingUnit.create(unitData);
      return teachingUnit;
    } catch (error) {
      throw new Error(`Erreur lors de la création de l'unité d'enseignement: ${error.message}`);
    }
  }

  // Récupérer toutes les unités d'enseignement
  async getAllTeachingUnits() {
    try {
      const teachingUnits = await TeachingUnit.findAll({
        include: [
          {
            model: Semester,
            attributes: ['semester_id', 'semester_name', 'semester_number']
          },
          {
            model: Course,
            attributes: ['course_id', 'course_code', 'course_name', 'course_credits']
          }
        ],
        order: [['unit_semester', 'ASC'], ['unit_code', 'ASC']]
      });
      return teachingUnits;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des unités d'enseignement: ${error.message}`);
    }
  }

  // Récupérer une unité d'enseignement par ID
  async getTeachingUnitById(unitId) {
    try {
      const teachingUnit = await TeachingUnit.findByPk(unitId, {
        include: [
          {
            model: Semester,
            attributes: ['semester_id', 'semester_name', 'semester_number', 'academic_year']
          },
          {
            model: Course,
            attributes: ['course_id', 'course_code', 'course_name', 'course_credits', 'course_type', 'course_hours']
          }
        ]
      });

      if (!teachingUnit) {
        throw new Error('Unité d\'enseignement non trouvée');
      }

      return teachingUnit;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération de l'unité d'enseignement: ${error.message}`);
    }
  }

  // Récupérer les unités d'enseignement par semestre
  async getTeachingUnitsBySemester(semesterId) {
    try {
      const teachingUnits = await TeachingUnit.findAll({
        where: { unit_semester: semesterId },
        include: [
          {
            model: Semester,
            attributes: ['semester_id', 'semester_name', 'semester_number']
          },
          {
            model: Course,
            attributes: ['course_id', 'course_code', 'course_name', 'course_credits']
          }
        ],
        order: [['unit_code', 'ASC']]
      });
      return teachingUnits;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des unités d'enseignement par semestre: ${error.message}`);
    }
  }

  // Récupérer les unités d'enseignement par type
  async getTeachingUnitsByType(unitType) {
    try {
      const teachingUnits = await TeachingUnit.findAll({
        where: { unit_type: unitType },
        include: [
          {
            model: Semester,
            attributes: ['semester_id', 'semester_name', 'semester_number']
          },
          {
            model: Course,
            attributes: ['course_id', 'course_code', 'course_name', 'course_credits']
          }
        ],
        order: [['unit_semester', 'ASC'], ['unit_code', 'ASC']]
      });
      return teachingUnits;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des unités d'enseignement par type: ${error.message}`);
    }
  }

  // Récupérer les unités d'enseignement avec leurs cours
  async getTeachingUnitsWithCourses() {
    try {
      const teachingUnits = await TeachingUnit.findAll({
        include: [
          {
            model: Semester,
            attributes: ['semester_id', 'semester_name', 'semester_number']
          },
          {
            model: Course,
            attributes: ['course_id', 'course_code', 'course_name', 'course_credits', 'course_type'],
            required: false
          }
        ],
        order: [['unit_semester', 'ASC'], ['unit_code', 'ASC']]
      });
      return teachingUnits;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des unités avec cours: ${error.message}`);
    }
  }

  // Mettre à jour une unité d'enseignement
  async updateTeachingUnit(unitId, updateData) {
    try {
      const teachingUnit = await TeachingUnit.findByPk(unitId);
      
      if (!teachingUnit) {
        throw new Error('Unité d\'enseignement non trouvée');
      }

      // Vérifier si le nouveau code existe déjà (exclure l'unité actuelle)
      if (updateData.unit_code && updateData.unit_code !== teachingUnit.unit_code) {
        const codeExists = await TeachingUnit.findOne({
          where: {
            unit_code: updateData.unit_code,
            unit_id: { [Op.ne]: unitId }
          }
        });

        if (codeExists) {
          throw new Error('Le code d\'unité d\'enseignement existe déjà');
        }
      }

      await teachingUnit.update(updateData);
      return teachingUnit;
    } catch (error) {
      throw new Error(`Erreur lors de la mise à jour de l'unité d'enseignement: ${error.message}`);
    }
  }

  // Supprimer une unité d'enseignement
  async deleteTeachingUnit(unitId) {
    try {
      const teachingUnit = await TeachingUnit.findByPk(unitId, {
        include: [Course]
      });
      
      if (!teachingUnit) {
        throw new Error('Unité d\'enseignement non trouvée');
      }

      // Vérifier si l'unité a des cours associés
      if (teachingUnit.Courses && teachingUnit.Courses.length > 0) {
        throw new Error('Impossible de supprimer une unité d\'enseignement avec des cours associés');
      }

      await teachingUnit.destroy();
      return { message: 'Unité d\'enseignement supprimée avec succès' };
    } catch (error) {
      throw new Error(`Erreur lors de la suppression de l'unité d'enseignement: ${error.message}`);
    }
  }

  // Calculer le total des crédits d'une unité
  async calculateUnitCredits(unitId) {
    try {
      const teachingUnit = await TeachingUnit.findByPk(unitId, {
        include: [
          {
            model: Course,
            attributes: ['course_credits']
          }
        ]
      });

      if (!teachingUnit) {
        throw new Error('Unité d\'enseignement non trouvée');
      }

      let totalCredits = 0;
      if (teachingUnit.Courses && teachingUnit.Courses.length > 0) {
        totalCredits = teachingUnit.Courses.reduce((sum, course) => sum + (course.course_credits || 0), 0);
      }

      // Mettre à jour le total des crédits si différent
      if (totalCredits !== teachingUnit.unit_credits) {
        await teachingUnit.update({ unit_credits: totalCredits });
      }

      return {
        unit_id: teachingUnit.unit_id,
        unit_code: teachingUnit.unit_code,
        unit_name: teachingUnit.unit_name,
        calculated_credits: totalCredits,
        previous_credits: teachingUnit.unit_credits,
        course_count: teachingUnit.Courses ? teachingUnit.Courses.length : 0
      };
    } catch (error) {
      throw new Error(`Erreur lors du calcul des crédits: ${error.message}`);
    }
  }

  // Rechercher des unités d'enseignement
  async searchTeachingUnits(searchCriteria) {
    try {
      const whereClause = {};
      
      if (searchCriteria.unit_code) {
        whereClause.unit_code = { [Op.like]: `%${searchCriteria.unit_code}%` };
      }
      
      if (searchCriteria.unit_name) {
        whereClause.unit_name = { [Op.like]: `%${searchCriteria.unit_name}%` };
      }
      
      if (searchCriteria.unit_semester) {
        whereClause.unit_semester = searchCriteria.unit_semester;
      }
      
      if (searchCriteria.unit_type) {
        whereClause.unit_type = searchCriteria.unit_type;
      }

      const teachingUnits = await TeachingUnit.findAll({
        where: whereClause,
        include: [
          {
            model: Semester,
            attributes: ['semester_id', 'semester_name', 'semester_number']
          }
        ],
        order: [['unit_semester', 'ASC'], ['unit_code', 'ASC']]
      });

      return teachingUnits;
    } catch (error) {
      throw new Error(`Erreur lors de la recherche des unités d'enseignement: ${error.message}`);
    }
  }

  // Obtenir les statistiques des unités d'enseignement
  async getTeachingUnitStats() {
    try {
      const stats = await TeachingUnit.findAll({
        attributes: [
          'unit_type',
          [sequelize.fn('COUNT', sequelize.col('unit_id')), 'unit_count'],
          [sequelize.fn('SUM', sequelize.col('unit_credits')), 'total_credits']
        ],
        group: ['unit_type'],
        raw: true
      });

      const semesterStats = await TeachingUnit.findAll({
        attributes: [
          'unit_semester',
          [sequelize.fn('COUNT', sequelize.col('unit_id')), 'unit_count']
        ],
        group: ['unit_semester'],
        order: [['unit_semester', 'ASC']],
        raw: true
      });

      return {
        by_type: stats,
        by_semester: semesterStats
      };
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des statistiques: ${error.message}`);
    }
  }

  // Vérifier si une unité existe par son code
  async checkUnitCodeExists(unitCode, excludeId = null) {
    try {
      const whereClause = { unit_code: unitCode };
      
      if (excludeId) {
        whereClause.unit_id = { [Op.ne]: excludeId };
      }

      const unit = await TeachingUnit.findOne({ where: whereClause });
      return !!unit;
    } catch (error) {
      throw new Error(`Erreur lors de la vérification du code: ${error.message}`);
    }
  }
}

module.exports = new TeachingUnitService();