const { AuditLog, Prospective, Person, Sequelize } = require('../models');
const { Op } = Sequelize;

class AuditLogService {
  async getAllAuditLogs(filters = {}) {
    const whereClause = {};
    
    // Filtres optionnels
    if (filters.prospective_id) whereClause.prospective_id = filters.prospective_id;
    if (filters.table_name) whereClause.table_name = filters.table_name;
    if (filters.action) whereClause.action = { [Op.like]: `%${filters.action}%` };

    // Filtre par date
    if (filters.start_date && filters.end_date) {
      whereClause.action_date = {
        [Op.between]: [filters.start_date, filters.end_date]
      };
    } else if (filters.start_date) {
      whereClause.action_date = { [Op.gte]: filters.start_date };
    } else if (filters.end_date) {
      whereClause.action_date = { [Op.lte]: filters.end_date };
    }

    // Filtre par plage d'IDs d'enregistrement
    if (filters.record_id) {
      whereClause.record_id = filters.record_id;
    } else if (filters.record_ids) {
      whereClause.record_id = { [Op.in]: filters.record_ids };
    }

    return await AuditLog.findAll({
      where: whereClause,
      include: [
        {
          model: Prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name']
          }]
        }
      ],
      order: [['action_date', 'DESC']],
      limit: filters.limit || 100
    });
  }

  async getAuditLogById(auditId) {
    return await AuditLog.findByPk(auditId, {
      include: [
        {
          model: Prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name', 'personal_email']
          }]
        }
      ]
    });
  }

  async createAuditLog(auditData) {
    // Validation des données requises
    if (!auditData.prospective_id || !auditData.action || !auditData.table_name) {
      throw new Error('prospective_id, action, and table_name are required');
    }

    // Vérifier que l'utilisateur existe
    const prospective = await Prospective.findByPk(auditData.prospective_id);
    if (!prospective) {
      throw new Error('Prospective not found');
    }

    return await AuditLog.create(auditData);
  }

  async logAction(prospectiveId, action, tableName, recordId = null, oldValue = null, newValue = null, ipAddress = null) {
    try {
      const auditLog = await this.createAuditLog({
        prospective_id: prospectiveId,
        action: action,
        table_name: tableName,
        record_id: recordId,
        old_value: oldValue ? JSON.stringify(oldValue) : null,
        new_value: newValue ? JSON.stringify(newValue) : null,
        ip_address: ipAddress
      });

      return auditLog;
    } catch (error) {
      console.error('Failed to create audit log:', error);
      // Ne pas propager l'erreur pour ne pas interrompre le flux principal
      return null;
    }
  }

  async getAuditLogsByProspective(prospectiveId, filters = {}) {
    const whereClause = { prospective_id: prospectiveId };
    
    if (filters.table_name) whereClause.table_name = filters.table_name;
    if (filters.action) whereClause.action = { [Op.like]: `%${filters.action}%` };

    if (filters.start_date && filters.end_date) {
      whereClause.action_date = {
        [Op.between]: [filters.start_date, filters.end_date]
      };
    }

    return await AuditLog.findAll({
      where: whereClause,
      include: [
        {
          model: Prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name']
          }]
        }
      ],
      order: [['action_date', 'DESC']],
      limit: filters.limit || 50
    });
  }

  async getAuditLogsByTable(tableName, filters = {}) {
    const whereClause = { table_name: tableName };
    
    if (filters.prospective_id) whereClause.prospective_id = filters.prospective_id;
    if (filters.action) whereClause.action = { [Op.like]: `%${filters.action}%` };
    if (filters.record_id) whereClause.record_id = filters.record_id;

    if (filters.start_date && filters.end_date) {
      whereClause.action_date = {
        [Op.between]: [filters.start_date, filters.end_date]
      };
    }

    return await AuditLog.findAll({
      where: whereClause,
      include: [
        {
          model: Prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name']
          }]
        }
      ],
      order: [['action_date', 'DESC']],
      limit: filters.limit || 100
    });
  }

  async getAuditLogsByRecord(tableName, recordId) {
    return await AuditLog.findAll({
      where: {
        table_name: tableName,
        record_id: recordId
      },
      include: [
        {
          model: Prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name']
          }]
        }
      ],
      order: [['action_date', 'DESC']]
    });
  }

  async getAuditStats(filters = {}) {
    const whereClause = {};
    
    if (filters.start_date && filters.end_date) {
      whereClause.action_date = {
        [Op.between]: [filters.start_date, filters.end_date]
      };
    }

    // Statistiques par action
    const actionStats = await AuditLog.findAll({
      attributes: [
        'action',
        [Sequelize.fn('COUNT', Sequelize.col('audit_id')), 'count']
      ],
      where: whereClause,
      group: ['action'],
      order: [[Sequelize.fn('COUNT', Sequelize.col('audit_id')), 'DESC']],
      raw: true
    });

    // Statistiques par table
    const tableStats = await AuditLog.findAll({
      attributes: [
        'table_name',
        [Sequelize.fn('COUNT', Sequelize.col('audit_id')), 'count']
      ],
      where: whereClause,
      group: ['table_name'],
      order: [[Sequelize.fn('COUNT', Sequelize.col('audit_id')), 'DESC']],
      raw: true
    });

    // Statistiques par utilisateur
    const prospectiveStats = await AuditLog.findAll({
      attributes: [
        'prospective_id',
        [Sequelize.fn('COUNT', Sequelize.col('audit_id')), 'count']
      ],
      where: whereClause,
      group: ['prospective_id'],
      include: [
        {
          model: Prospective,
          attributes: ['prospective_id'],
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name']
          }]
        }
      ],
      order: [[Sequelize.fn('COUNT', Sequelize.col('audit_id')), 'DESC']],
      limit: 10
    });

    // Activité par jour
    const dailyActivity = await AuditLog.findAll({
      attributes: [
        [Sequelize.fn('DATE', Sequelize.col('action_date')), 'date'],
        [Sequelize.fn('COUNT', Sequelize.col('audit_id')), 'count']
      ],
      where: whereClause,
      group: ['date'],
      order: [['date', 'DESC']],
      limit: 30,
      raw: true
    });

    const totalLogs = await AuditLog.count({ where: whereClause });

    return {
      total: totalLogs,
      by_action: actionStats.reduce((acc, stat) => {
        acc[stat.action] = parseInt(stat.count);
        return acc;
      }, {}),
      by_table: tableStats.reduce((acc, stat) => {
        acc[stat.table_name] = parseInt(stat.count);
        return acc;
      }, {}),
      by_prospective: prospectiveStats.map(stat => ({
        prospective_id: stat.prospective_id,
        count: parseInt(stat.get('count')),
        prospective: stat.Prospective ? {
          first_name: stat.Prospective.Person.first_name,
          last_name: stat.Prospective.Person.last_name
        } : null
      })),
      daily_activity: dailyActivity
    };
  }

  async searchAuditLogs(searchTerm, filters = {}) {
    if (!searchTerm || searchTerm.length < 2) {
      throw new Error('Search term must be at least 2 characters long');
    }

    const whereClause = {
      [Op.or]: [
        { action: { [Op.like]: `%${searchTerm}%` } },
        { table_name: { [Op.like]: `%${searchTerm}%` } },
        { old_value: { [Op.like]: `%${searchTerm}%` } },
        { new_value: { [Op.like]: `%${searchTerm}%` } },
        { ip_address: { [Op.like]: `%${searchTerm}%` } }
      ]
    };

    // Appliquer les filtres supplémentaires
    if (filters.prospective_id) whereClause.prospective_id = filters.prospective_id;
    if (filters.table_name) whereClause.table_name = filters.table_name;

    if (filters.start_date && filters.end_date) {
      whereClause.action_date = {
        [Op.between]: [filters.start_date, filters.end_date]
      };
    }

    return await AuditLog.findAll({
      where: whereClause,
      include: [
        {
          model: Prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name']
          }]
        }
      ],
      order: [['action_date', 'DESC']],
      limit: 50
    });
  }

  async getRecentActivity(limit = 20) {
    return await AuditLog.findAll({
      include: [
        {
          model: Prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name']
          }]
        }
      ],
      order: [['action_date', 'DESC']],
      limit: limit
    });
  }

  async cleanupOldLogs(daysToKeep = 365) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const result = await AuditLog.destroy({
      where: {
        action_date: {
          [Op.lt]: cutoffDate
        }
      }
    });

    return {
      deletedCount: result,
      cutoffDate: cutoffDate
    };
  }

  async getActionTimeline(prospectiveId = null, days = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const whereClause = {
      action_date: {
        [Op.gte]: startDate
      }
    };

    if (prospectiveId) {
      whereClause.prospective_id = prospectiveId;
    }

    const timeline = await AuditLog.findAll({
      where: whereClause,
      include: [
        {
          model: Prospective,
          include: [{
            model: Person,
            attributes: ['first_name', 'last_name']
          }]
        }
      ],
      order: [['action_date', 'ASC']]
    });

    // Grouper par jour
    const groupedByDay = timeline.reduce((acc, log) => {
      const date = log.action_date.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(log);
      return acc;
    }, {});

    return {
      start_date: startDate,
      end_date: new Date(),
      timeline: groupedByDay
    };
  }

  async getSuspiciousActivity(threshold = 10) {
    // Détecter les activités suspectes (trop d'actions en peu de temps)
    const recentActivity = await this.getRecentActivity(1000);
    
    // Grouper par utilisateur et compter les actions récentes
    const prospectiveActivity = recentActivity.reduce((acc, log) => {
      const prospectiveId = log.prospective_id;
      if (!acc[prospectiveId]) {
        acc[prospectiveId] = {
          count: 0,
          actions: [],
          prospective: log.Prospective
        };
      }
      acc[prospectiveId].count++;
      acc[prospectiveId].actions.push(log);
      return acc;
    }, {});

    // Filtrer les utilisateurs avec une activité suspecte
    const suspiciousProspectives = Object.entries(prospectiveActivity)
      .filter(([prospectiveId, data]) => data.count > threshold)
      .map(([prospectiveId, data]) => ({
        prospective_id: parseInt(prospectiveId),
        action_count: data.count,
        prospective: data.prospective,
        recent_actions: data.actions.slice(0, 5) // 5 actions récentes
      }));

    return {
      threshold: threshold,
      suspicious_prospectives: suspiciousProspectives
    };
  }
}

module.exports = new AuditLogService();