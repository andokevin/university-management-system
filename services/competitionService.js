const { Competition, University, Application, prospective, Person, Sequelize } = require('../models');
const { Op } = Sequelize;

class CompetitionService {
  async getAllCompetitions(filters = {}) {
    const whereClause = {};
    
    // Filtres optionnels
    if (filters.competition_university) whereClause.competition_university = filters.competition_university;
    if (filters.competition_type) whereClause.competition_type = filters.competition_type;
    if (filters.competition_status) whereClause.competition_status = filters.competition_status;

    // Filtre par date
    if (filters.upcoming) {
      whereClause.competition_opening_date = { [Op.gt]: new Date() };
    } else if (filters.active) {
      const currentDate = new Date();
      whereClause.competition_opening_date = { [Op.lte]: currentDate };
      whereClause.competition_closing_date = { [Op.gte]: currentDate };
    } else if (filters.ended) {
      whereClause.competition_closing_date = { [Op.lt]: new Date() };
    }

    return await Competition.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_id', 'university_name', 'university_city']
        },
        {
          model: Application,
          attributes: ['application_id', 'application_status'],
          required: false
        }
      ],
      order: [['competition_opening_date', 'ASC']]
    });
  }

  async getCompetitionById(competitionId) {
    return await Competition.findByPk(competitionId, {
      include: [
        { 
          model: University,
          attributes: { exclude: ['created_at'] }
        },
        {
          model: Application,
          include: [
            {
              model: prospective,
              include: [{
                model: Person,
                attributes: ['first_name', 'last_name', 'national_id', 'personal_email']
              }]
            }
          ],
          order: [['application_date', 'DESC']]
        }
      ]
    });
  }

  async createCompetition(competitionData) {
    // Validation des dates
    if (new Date(competitionData.competition_opening_date) >= new Date(competitionData.competition_closing_date)) {
      throw new Error('Opening date must be before closing date');
    }

    // Vérifier que l'université existe
    const university = await University.findByPk(competitionData.competition_university);
    if (!university) {
      throw new Error('University not found');
    }

    return await Competition.create(competitionData);
  }

  async updateCompetition(competitionId, competitionData) {
    const competition = await Competition.findByPk(competitionId);
    if (!competition) {
      throw new Error('Competition not found');
    }

    // Validation des dates si fournies
    if (competitionData.competition_opening_date && competitionData.competition_closing_date) {
      if (new Date(competitionData.competition_opening_date) >= new Date(competitionData.competition_closing_date)) {
        throw new Error('Opening date must be before closing date');
      }
    } else if (competitionData.competition_opening_date) {
      if (new Date(competitionData.competition_opening_date) >= new Date(competition.competition_closing_date)) {
        throw new Error('Opening date must be before closing date');
      }
    } else if (competitionData.competition_closing_date) {
      if (new Date(competition.competition_opening_date) >= new Date(competitionData.competition_closing_date)) {
        throw new Error('Opening date must be before closing date');
      }
    }

    return await competition.update(competitionData);
  }

  async deleteCompetition(competitionId) {
    const competition = await Competition.findByPk(competitionId);
    if (!competition) {
      throw new Error('Competition not found');
    }

    // Vérifier les dépendances (candidatures)
    const applicationCount = await Application.count({ where: { application_competition: competitionId } });
    if (applicationCount > 0) {
      throw new Error('Cannot delete competition with associated applications');
    }

    return await competition.destroy();
  }

  async getCompetitionsByUniversity(universityId, filters = {}) {
    const whereClause = { competition_university: universityId };
    
    if (filters.competition_type) whereClause.competition_type = filters.competition_type;
    if (filters.competition_status) whereClause.competition_status = filters.competition_status;

    // Filtre par statut de date
    if (filters.upcoming) {
      whereClause.competition_opening_date = { [Op.gt]: new Date() };
    } else if (filters.active) {
      const currentDate = new Date();
      whereClause.competition_opening_date = { [Op.lte]: currentDate };
      whereClause.competition_closing_date = { [Op.gte]: currentDate };
    }

    return await Competition.findAll({
      where: whereClause,
      include: [
        {
          model: Application,
          attributes: ['application_id'],
          required: false
        }
      ],
      order: [['competition_opening_date', 'ASC']]
    });
  }

  async getCompetitionsByType(competitionType, universityId = null) {
    const whereClause = { competition_type: competitionType };
    
    if (universityId) {
      whereClause.competition_university = universityId;
    }

    return await Competition.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        },
        {
          model: Application,
          attributes: ['application_id'],
          required: false
        }
      ],
      order: [['competition_opening_date', 'ASC']]
    });
  }

  async updateCompetitionStatus(competitionId, status) {
    const competition = await Competition.findByPk(competitionId);
    if (!competition) {
      throw new Error('Competition not found');
    }

    if (!['open', 'closed', 'ongoing'].includes(status)) {
      throw new Error('Invalid status value');
    }

    return await competition.update({ competition_status: status });
  }

  async getCompetitionStats(competitionId) {
    const competition = await Competition.findByPk(competitionId, {
      include: [
        {
          model: Application,
          attributes: ['application_id', 'application_status'],
          required: false
        }
      ]
    });

    if (!competition) {
      throw new Error('Competition not found');
    }

    const applications = competition.Applications || [];
    const applicationStats = {
      total: applications.length,
      pending: applications.filter(app => app.application_status === 'pending').length,
      validated: applications.filter(app => app.application_status === 'validated').length,
      rejected: applications.filter(app => app.application_status === 'rejected').length,
      selected: applications.filter(app => app.application_status === 'selected').length
    };

    // Calculer le taux de conversion
    const conversionRate = applicationStats.total > 0 
      ? ((applicationStats.validated + applicationStats.selected) / applicationStats.total * 100).toFixed(2)
      : 0;

    // Jours restants
    const currentDate = new Date();
    const closingDate = new Date(competition.competition_closing_date);
    const daysRemaining = Math.ceil((closingDate - currentDate) / (1000 * 60 * 60 * 24));

    return {
      competition: {
        competition_id: competition.competition_id,
        competition_name: competition.competition_name,
        competition_status: competition.competition_status,
        days_remaining: daysRemaining > 0 ? daysRemaining : 0
      },
      applications: applicationStats,
      conversion_rate: parseFloat(conversionRate),
      financial: {
        total_fees: applicationStats.total * (parseFloat(competition.competition_application_fee) || 0),
        estimated_revenue: applicationStats.validated * (parseFloat(competition.competition_application_fee) || 0)
      }
    };
  }

  async searchCompetitions(searchTerm, universityId = null) {
    if (!searchTerm || searchTerm.length < 2) {
      throw new Error('Search term must be at least 2 characters long');
    }

    const whereClause = {
      [Op.or]: [
        { competition_name: { [Op.like]: `%${searchTerm}%` } },
        { competition_description: { [Op.like]: `%${searchTerm}%` } }
      ]
    };

    if (universityId) {
      whereClause.competition_university = universityId;
    }

    return await Competition.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        },
        {
          model: Application,
          attributes: ['application_id'],
          required: false
        }
      ],
      limit: 50,
      order: [['competition_opening_date', 'DESC']]
    });
  }

  async getUpcomingCompetitions(days = 30) {
    const currentDate = new Date();
    const futureDate = new Date();
    futureDate.setDate(currentDate.getDate() + days);

    return await Competition.findAll({
      where: {
        competition_opening_date: {
          [Op.between]: [currentDate, futureDate]
        },
        competition_status: 'open'
      },
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city', 'university_email']
        }
      ],
      order: [['competition_opening_date', 'ASC']]
    });
  }

  async getActiveCompetitions() {
    const currentDate = new Date();

    return await Competition.findAll({
      where: {
        competition_opening_date: { [Op.lte]: currentDate },
        competition_closing_date: { [Op.gte]: currentDate },
        competition_status: 'open'
      },
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        },
        {
          model: Application,
          attributes: ['application_id'],
          required: false
        }
      ],
      order: [['competition_closing_date', 'ASC']]
    });
  }

  async getCompetitionApplications(competitionId, filters = {}) {
    const competition = await Competition.findByPk(competitionId, {
      include: [
        {
          model: Application,
          include: [
            {
              model: prospective,
              include: [{
                model: Person,
                attributes: ['first_name', 'last_name', 'national_id', 'birth_date', 'personal_email', 'phone']
              }]
            }
          ],
          where: filters.application_status ? { application_status: filters.application_status } : {},
          order: [['application_date', filters.order === 'asc' ? 'ASC' : 'DESC']]
        }
      ]
    });

    if (!competition) {
      throw new Error('Competition not found');
    }

    return competition.Applications || [];
  }

  async closeExpiredCompetitions() {
    const currentDate = new Date();

    const result = await Competition.update(
      { competition_status: 'closed' },
      {
        where: {
          competition_closing_date: { [Op.lt]: currentDate },
          competition_status: 'open'
        }
      }
    );

    return {
      closedCount: result[0],
      currentDate: currentDate
    };
  }

  async getCompetitionFinancials(competitionId) {
    const competition = await Competition.findByPk(competitionId);
    if (!competition) {
      throw new Error('Competition not found');
    }

    const applications = await Application.findAll({
      where: { 
        application_competition: competitionId,
        application_status: ['validated', 'selected']
      },
      attributes: [
        'application_status',
        [Sequelize.fn('COUNT', Sequelize.col('application_id')), 'count']
      ],
      group: ['application_status'],
      raw: true
    });

    const applicationFee = parseFloat(competition.competition_application_fee) || 0;
    let totalCollected = 0;
    let totalExpected = 0;

    applications.forEach(app => {
      const count = parseInt(app.count);
      totalCollected += count * applicationFee;
    });

    // Total des candidatures validées et sélectionnées
    const totalValidatedApplications = applications.reduce((sum, app) => sum + parseInt(app.count), 0);

    // Revenu potentiel si toutes les candidatures en attente sont validées
    const pendingApplications = await Application.count({
      where: { 
        application_competition: competitionId,
        application_status: 'pending'
      }
    });

    totalExpected = totalCollected + (pendingApplications * applicationFee);

    return {
      competition: {
        name: competition.competition_name,
        application_fee: applicationFee
      },
      financials: {
        total_collected: totalCollected,
        total_expected: totalExpected,
        pending_revenue: pendingApplications * applicationFee,
        application_breakdown: applications.reduce((acc, app) => {
          acc[app.application_status] = {
            count: parseInt(app.count),
            revenue: parseInt(app.count) * applicationFee
          };
          return acc;
        }, {})
      }
    };
  }

  async duplicateCompetition(competitionId, newDates = {}) {
    const originalCompetition = await Competition.findByPk(competitionId);
    if (!originalCompetition) {
      throw new Error('Competition not found');
    }

    const competitionData = {
      competition_university: originalCompetition.competition_university,
      competition_name: `${originalCompetition.competition_name} (Copie)`,
      competition_type: originalCompetition.competition_type,
      competition_opening_date: newDates.opening_date || originalCompetition.competition_opening_date,
      competition_closing_date: newDates.closing_date || originalCompetition.competition_closing_date,
      competition_application_fee: originalCompetition.competition_application_fee,
      competition_description: originalCompetition.competition_description,
      competition_status: 'open'
    };

    return await this.createCompetition(competitionData);
  }

  async getCompetitionsSummary() {
    const totalCompetitions = await Competition.count();
    const activeCompetitions = await this.getActiveCompetitions();
    const upcomingCompetitions = await this.getUpcomingCompetitions(30);

    const typeStats = await Competition.findAll({
      attributes: [
        'competition_type',
        [Sequelize.fn('COUNT', Sequelize.col('competition_id')), 'count']
      ],
      group: ['competition_type'],
      raw: true
    });

    const statusStats = await Competition.findAll({
      attributes: [
        'competition_status',
        [Sequelize.fn('COUNT', Sequelize.col('competition_id')), 'count']
      ],
      group: ['competition_status'],
      raw: true
    });

    return {
      total: totalCompetitions,
      active: activeCompetitions.length,
      upcoming: upcomingCompetitions.length,
      by_type: typeStats.reduce((acc, stat) => {
        acc[stat.competition_type] = parseInt(stat.count);
        return acc;
      }, {}),
      by_status: statusStats.reduce((acc, stat) => {
        acc[stat.competition_status] = parseInt(stat.count);
        return acc;
      }, {})
    };
  }
}

module.exports = new CompetitionService();