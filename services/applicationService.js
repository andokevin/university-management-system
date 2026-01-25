const { Application, prospective, Person, Competition, University, Sequelize } = require('../models');
const { Op } = Sequelize;

class ApplicationService {
  async getAllApplications(filters = {}) {
    const whereClause = {};
    
    // Filtres optionnels
    if (filters.application_status) whereClause.application_status = filters.application_status;
    if (filters.application_competition) whereClause.application_competition = filters.application_competition;
    if (filters.application_prospective) whereClause.application_prospective = filters.application_prospective;

    // Filtre par date
    if (filters.start_date && filters.end_date) {
      whereClause.application_date = {
        [Op.between]: [filters.start_date, filters.end_date]
      };
    }

    return await Application.findAll({
      where: whereClause,
      include: [
        {
          model: prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name', 'national_id', 'birth_date', 'personal_email']
          }]
        },
        {
          model: Competition,
          include: [{
            model: University,
            attributes: ['university_name', 'university_city']
          }]
        }
      ],
      order: [['application_date', 'DESC']]
    });
  }

  async getApplicationById(applicationId) {
    return await Application.findByPk(applicationId, {
      include: [
        {
          model: prospective,
          include: [{
            model: Person,
            attributes: { exclude: ['created_at'] }
          }]
        },
        {
          model: Competition,
          include: [{
            model: University,
            attributes: ['university_id', 'university_name', 'university_city', 'university_phone']
          }]
        }
      ]
    });
  }

  async createApplication(applicationData) {
    // Vérifier si le candidat existe
    const prospective = await prospective.findByPk(applicationData.application_prospective);
    if (!prospective) {
      throw new Error('prospective not found');
    }

    // Vérifier si le concours existe et est ouvert
    const competition = await Competition.findByPk(applicationData.application_competition);
    if (!competition) {
      throw new Error('Competition not found');
    }

    if (competition.status !== 'open') {
      throw new Error('Competition is not open for applications');
    }

    // Vérifier si la date de clôture n'est pas dépassée
    const currentDate = new Date();
    if (competition.closing_date < currentDate) {
      throw new Error('Competition application period has ended');
    }

    // Vérifier si le candidat n'a pas déjà postulé à ce concours
    const existingApplication = await Application.findOne({
      where: {
        application_prospective: applicationData.application_prospective,
        application_competition: applicationData.application_competition
      }
    });

    if (existingApplication) {
      throw new Error('prospective has already applied to this competition');
    }

    return await Application.create(applicationData);
  }

  async updateApplication(applicationId, applicationData) {
    const application = await Application.findByPk(applicationId);
    if (!application) {
      throw new Error('Application not found');
    }

    // Empêcher la modification de certains champs après validation
    if (application.application_status !== 'pending' && applicationData.application_competition) {
      throw new Error('Cannot change competition for a validated application');
    }

    return await application.update(applicationData);
  }

  async deleteApplication(applicationId) {
    const application = await Application.findByPk(applicationId);
    if (!application) {
      throw new Error('Application not found');
    }

    // Empêcher la suppression des candidatures validées
    if (application.application_status !== 'pending') {
      throw new Error('Cannot delete a validated application');
    }

    return await application.destroy();
  }

  async updateApplicationStatus(applicationId, status) {
    const application = await Application.findByPk(applicationId);
    if (!application) {
      throw new Error('Application not found');
    }

    const validStatuses = ['pending', 'validated', 'rejected', 'selected'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Status must be one of: ${validStatuses.join(', ')}`);
    }

    return await application.update({ application_status: status });
  }

  async getApplicationsByprospective(prospectiveId) {
    return await Application.findAll({
      where: { application_prospective: prospectiveId },
      include: [
        {
          model: Competition,
          include: [{
            model: University,
            attributes: ['university_name', 'university_city', 'university_email']
          }]
        }
      ],
      order: [['application_date', 'DESC']]
    });
  }

  async getApplicationsByCompetition(competitionId, filters = {}) {
    const whereClause = { application_competition: competitionId };
    
    if (filters.application_status) {
      whereClause.application_status = filters.application_status;
    }

    return await Application.findAll({
      where: whereClause,
      include: [
        {
          model: prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name', 'national_id', 'birth_date', 'personal_email', 'phone']
          }]
        }
      ],
      order: [['application_date', 'ASC']]
    });
  }

  async getApplicationsByStatus(status, competitionId = null) {
    const whereClause = { application_status: status };
    
    if (competitionId) {
      whereClause.application_competition = competitionId;
    }

    return await Application.findAll({
      where: whereClause,
      include: [
        {
          model: prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name', 'national_id']
          }]
        },
        {
          model: Competition,
          include: [{
            model: University,
            attributes: ['university_name']
          }]
        }
      ],
      order: [['application_date', 'DESC']]
    });
  }

  async validateApplication(applicationId) {
    const application = await Application.findByPk(applicationId);
    if (!application) {
      throw new Error('Application not found');
    }

    // Vérifications supplémentaires avant validation
    if (application.application_status !== 'pending') {
      throw new Error('Application is not in pending status');
    }

    return await application.update({ application_status: 'validated' });
  }

  async rejectApplication(applicationId, reason = null) {
    const application = await Application.findByPk(applicationId);
    if (!application) {
      throw new Error('Application not found');
    }

    return await application.update({ 
      application_status: 'rejected'
    });
  }

  async selectApplication(applicationId) {
    const application = await Application.findByPk(applicationId);
    if (!application) {
      throw new Error('Application not found');
    }

    // Vérifier que la candidature est validée avant sélection
    if (application.application_status !== 'validated') {
      throw new Error('Only validated applications can be selected');
    }

    return await application.update({ application_status: 'selected' });
  }

  async getApplicationStats(competitionId = null) {
    const whereClause = {};
    if (competitionId) {
      whereClause.application_competition = competitionId;
    }

    const totalApplications = await Application.count({ where: whereClause });
    
    const statusStats = await Application.findAll({
      attributes: [
        'application_status',
        [Sequelize.fn('COUNT', Sequelize.col('application_id')), 'count']
      ],
      where: whereClause,
      group: ['application_status'],
      raw: true
    });

    // Statistiques par jour
    const dailyStats = await Application.findAll({
      attributes: [
        [Sequelize.fn('DATE', Sequelize.col('application_date')), 'date'],
        [Sequelize.fn('COUNT', Sequelize.col('application_id')), 'count']
      ],
      where: whereClause,
      group: ['date'],
      order: [['date', 'DESC']],
      limit: 30,
      raw: true
    });

    return {
      total: totalApplications,
      by_status: statusStats.reduce((acc, stat) => {
        acc[stat.application_status] = parseInt(stat.count);
        return acc;
      }, {}),
      daily_trend: dailyStats
    };
  }

  async searchApplications(searchTerm, competitionId = null) {
    if (!searchTerm || searchTerm.length < 2) {
      throw new Error('Search term must be at least 2 characters long');
    }

    const whereClause = {};
    if (competitionId) {
      whereClause.application_competition = competitionId;
    }

    return await Application.findAll({
      where: whereClause,
      include: [
        {
          model: prospective,
          include: [{
            model: Person,
            where: {
              [Op.or]: [
                { first_name: { [Op.like]: `%${searchTerm}%` } },
                { last_name: { [Op.like]: `%${searchTerm}%` } },
                { national_id: { [Op.like]: `%${searchTerm}%` } },
                { personal_email: { [Op.like]: `%${searchTerm}%` } }
              ]
            },
            required: true
          }]
        },
        {
          model: Competition,
          include: [{
            model: University,
            attributes: ['university_name']
          }]
        }
      ],
      limit: 50,
      order: [['application_date', 'DESC']]
    });
  }

  async getPendingApplicationsCount(competitionId = null) {
    const whereClause = { application_status: 'pending' };
    if (competitionId) {
      whereClause.application_competition = competitionId;
    }

    return await Application.count({ where: whereClause });
  }

  async bulkUpdateApplicationStatus(applicationIds, status) {
    const validStatuses = ['pending', 'validated', 'rejected', 'selected'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Status must be one of: ${validStatuses.join(', ')}`);
    }

    const result = await Application.update(
      { application_status: status },
      {
        where: {
          application_id: { [Op.in]: applicationIds }
        }
      }
    );

    return {
        updatedCount: result[0],
        status: status
    };
  }

  async getApplicationsWithExpiredCompetitions() {
    const currentDate = new Date();
    
    return await Application.findAll({
      where: {
        application_status: 'pending'
      },
      include: [
        {
          model: Competition,
          where: {
            closing_date: { [Op.lt]: currentDate }
          },
          required: true
        },
        {
          model: prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name', 'personal_email']
          }]
        }
      ]
    });
  }

  async autoRejectExpiredApplications() {
    const expiredApplications = await this.getApplicationsWithExpiredCompetitions();
    const applicationIds = expiredApplications.map(app => app.application_id);
    
    if (applicationIds.length > 0) {
      const result = await this.bulkUpdateApplicationStatus(applicationIds, 'rejected');
      
      return {
        rejectedCount: result.updatedCount,
        applications: expiredApplications
      };
    }

    return {
      rejectedCount: 0,
      applications: []
    };
  }

  async getApplicationTimeline(applicationId) {
    const application = await this.getApplicationById(applicationId);
    if (!application) {
      throw new Error('Application not found');
    }

    const timeline = [
      {
        date: application.application_date,
        status: 'submitted',
        description: 'Application submitted'
      }
    ];

    // Ajouter les événements basés sur le statut
    if (application.application_status === 'validated') {
      timeline.push({
        date: application.updatedAt || new Date(),
        status: 'validated',
        description: 'Application validated by administration'
      });
    } else if (application.application_status === 'rejected') {
      timeline.push({
        date: application.updatedAt || new Date(),
        status: 'rejected',
        description: 'Application rejected'
      });
    } else if (application.application_status === 'selected') {
      timeline.push({
        date: application.updatedAt || new Date(),
        status: 'selected',
        description: 'prospective selected for the competition'
      });
    }

    return {
      application_id: applicationId,
      current_status: application.application_status,
      timeline: timeline
    };
  }
}

module.exports = new ApplicationService();