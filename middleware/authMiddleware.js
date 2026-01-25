const { Prospective } = require('../models');

const authMiddleware = {
  // Vérifie que l'utilisateur est connecté
  isAuthenticated: (req, res, next) => {
    if (!req.session.prospectiveId) {
      return res.status(401).json({
        success: false,
        error: 'Accès refusé. Utilisateur non connecté.'
      });
    }
    next();
  },

  // Vérifie si l'utilisateur a un rôle spécifique
  requireRole: (requiredRole) => {
    return async (req, res, next) => {
      try {
        if (!req.session.prospectiveId) {
          return res.status(401).json({ success: false, error: 'Non connecté' });
        }

        const prospective = await Prospective.findByPk(req.session.prospectiveId);
        if (!prospective || prospective.prospective_role !== requiredRole) {
          return res.status(403).json({
            success: false,
            error: `Accès refusé. Rôle ${requiredRole} requis.`
          });
        }

        next();
      } catch (error) {
        console.error(error);
        res.status(500).json({
          success: false,
          error: 'Erreur d’authentification'
        });
      }
    };
  },

  // Vérifie si l'utilisateur appartient à la même université
  sameUniversity: async (req, res, next) => {
    try {
      if (!req.session.prospectiveId) {
        return res.status(401).json({ success: false, error: 'Non connecté' });
      }

      const targetProspective = await Prospective.findByPk(req.params.id);
      const currentProspective = await Prospective.findByPk(req.session.prospectiveId);

      if (!targetProspective) {
        return res.status(404).json({ success: false, error: 'Utilisateur cible introuvable' });
      }

      if (currentProspective.prospective_university !== targetProspective.prospective_university &&
          currentProspective.prospective_role !== 'super_admin') {
        return res.status(403).json({
          success: false,
          error: 'Accès refusé. Université différente.'
        });
      }

      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erreur d’autorisation'
      });
    }
  }
};

module.exports = authMiddleware;
