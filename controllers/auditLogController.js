const auditLogService = require('../services/auditLogService');

class AuditLogController {
  // GET /api/audit-logs - Récupérer tous les logs d'audit
  async getAllAuditLogs(req, res) {
    try {
      const filters = {
        prospective_id: req.query.prospective_id,
        table_name: req.query.table_name,
        action: req.query.action,
        record_id: req.query.record_id,
        record_ids: req.query.record_ids ? req.query.record_ids.split(',').map(id => parseInt(id)) : undefined,
        start_date: req.query.start_date,
        end_date: req.query.end_date,
        limit: req.query.limit ? parseInt(req.query.limit) : undefined
      };

      // Nettoyer les filtres undefined
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const auditLogs = await auditLogService.getAllAuditLogs(filters);
      
      res.json({
        success: true,
        data: auditLogs,
        count: auditLogs.length,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/audit-logs/:id - Récupérer un log d'audit par ID
  async getAuditLogById(req, res) {
    try {
      const auditLog = await auditLogService.getAuditLogById(req.params.id);
      
      if (!auditLog) {
        return res.status(404).json({
          success: false,
          error: 'Audit log not found'
        });
      }

      res.json({
        success: true,
        data: auditLog
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/audit-logs - Créer un nouveau log d'audit
  async createAuditLog(req, res) {
    try {
      const auditData = {
        prospective_id: req.body.prospective_id,
        action: req.body.action,
        table_name: req.body.table_name,
        record_id: req.body.record_id,
        old_value: req.body.old_value,
        new_value: req.body.new_value,
        ip_address: req.body.ip_address
      };

      const auditLog = await auditLogService.createAuditLog(auditData);
      
      res.status(201).json({
        success: true,
        message: 'Audit log created successfully',
        data: auditLog
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/audit-logs/prospective/:prospectiveId - Récupérer les logs d'un utilisateur
  async getAuditLogsByProspective(req, res) {
    try {
      const filters = {
        table_name: req.query.table_name,
        action: req.query.action,
        start_date: req.query.start_date,
        end_date: req.query.end_date,
        limit: req.query.limit ? parseInt(req.query.limit) : undefined
      };

      const auditLogs = await auditLogService.getAuditLogsByProspective(req.params.prospectiveId, filters);
      
      res.json({
        success: true,
        data: auditLogs,
        count: auditLogs.length,
        prospective_id: req.params.prospectiveId,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/audit-logs/table/:tableName - Récupérer les logs d'une table
  async getAuditLogsByTable(req, res) {
    try {
      const filters = {
        prospective_id: req.query.prospective_id,
        action: req.query.action,
        record_id: req.query.record_id,
        start_date: req.query.start_date,
        end_date: req.query.end_date,
        limit: req.query.limit ? parseInt(req.query.limit) : undefined
      };

      const auditLogs = await auditLogService.getAuditLogsByTable(req.params.tableName, filters);
      
      res.json({
        success: true,
        data: auditLogs,
        count: auditLogs.length,
        table_name: req.params.tableName,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/audit-logs/record/:tableName/:recordId - Récupérer les logs d'un enregistrement
  async getAuditLogsByRecord(req, res) {
    try {
      const auditLogs = await auditLogService.getAuditLogsByRecord(
        req.params.tableName, 
        req.params.recordId
      );
      
      res.json({
        success: true,
        data: auditLogs,
        count: auditLogs.length,
        table_name: req.params.tableName,
        record_id: req.params.recordId
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/audit-logs/stats/overview - Récupérer les statistiques des logs
  async getAuditStats(req, res) {
    try {
      const filters = {
        start_date: req.query.start_date,
        end_date: req.query.end_date
      };

      const stats = await auditLogService.getAuditStats(filters);
      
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

  // GET /api/audit-logs/search/:term - Rechercher dans les logs
  async searchAuditLogs(req, res) {
    try {
      const { term } = req.params;
      const filters = {
        prospective_id: req.query.prospective_id,
        table_name: req.query.table_name,
        start_date: req.query.start_date,
        end_date: req.query.end_date
      };

      const auditLogs = await auditLogService.searchAuditLogs(term, filters);
      
      res.json({
        success: true,
        data: auditLogs,
        count: auditLogs.length,
        searchTerm: term
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/audit-logs/activity/recent - Récupérer l'activité récente
  async getRecentActivity(req, res) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit) : 20;
      const activity = await auditLogService.getRecentActivity(limit);
      
      res.json({
        success: true,
        data: activity,
        count: activity.length,
        limit: limit
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // DELETE /api/audit-logs/cleanup - Nettoyer les anciens logs
  async cleanupOldLogs(req, res) {
    try {
      const daysToKeep = req.query.days ? parseInt(req.query.days) : 365;
      
      if (daysToKeep < 30) {
        return res.status(400).json({
          success: false,
          error: 'Minimum retention period is 30 days'
        });
      }

      const result = await auditLogService.cleanupOldLogs(daysToKeep);
      
      res.json({
        success: true,
        message: `Cleaned up ${result.deletedCount} old audit logs`,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/audit-logs/timeline - Récupérer le timeline des actions
  async getActionTimeline(req, res) {
    try {
      const prospectiveId = req.query.prospective_id;
      const days = req.query.days ? parseInt(req.query.days) : 7;
      
      const timeline = await auditLogService.getActionTimeline(prospectiveId, days);
      
      res.json({
        success: true,
        data: timeline
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/audit-logs/security/suspicious - Détecter les activités suspectes
  async getSuspiciousActivity(req, res) {
    try {
      const threshold = req.query.threshold ? parseInt(req.query.threshold) : 10;
      
      const suspiciousActivity = await auditLogService.getSuspiciousActivity(threshold);
      
      res.json({
        success: true,
        data: suspiciousActivity
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/audit-logs/log-action - Logger une action (utilitaire)
  async logAction(req, res) {
    try {
      const { prospective_id, action, table_name, record_id, old_value, new_value, ip_address } = req.body;
      
      if (!prospective_id || !action || !table_name) {
        return res.status(400).json({
          success: false,
          error: 'prospective_id, action, and table_name are required'
        });
      }

      const auditLog = await auditLogService.logAction(
        prospective_id, 
        action, 
        table_name, 
        record_id, 
        old_value, 
        new_value, 
        ip_address
      );
      
      res.status(201).json({
        success: true,
        message: 'Action logged successfully',
        data: auditLog
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new AuditLogController();