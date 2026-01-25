const express = require('express');
const auditLogController = require('../controllers/auditLogController');
const router = express.Router();

// Routes principales CRUD
router.get('/', auditLogController.getAllAuditLogs);
router.get('/:id', auditLogController.getAuditLogById);
router.post('/', auditLogController.createAuditLog);

// Routes de recherche et consultation
router.get('/prospective/:prospectiveId', auditLogController.getAuditLogsByProspective);
router.get('/table/:tableName', auditLogController.getAuditLogsByTable);
router.get('/record/:tableName/:recordId', auditLogController.getAuditLogsByRecord);
router.get('/search/:term', auditLogController.searchAuditLogs);
router.get('/activity/recent', auditLogController.getRecentActivity);
router.get('/timeline', auditLogController.getActionTimeline);

// Routes de statistiques et rapports
router.get('/stats/overview', auditLogController.getAuditStats);
router.get('/security/suspicious', auditLogController.getSuspiciousActivity);

// Routes administratives
router.delete('/cleanup', auditLogController.cleanupOldLogs);
router.post('/log-action', auditLogController.logAction);

module.exports = router;