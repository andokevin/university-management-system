const { Prospective } = require('../models');
const bcrypt = require('bcrypt');

const authController = {
  /**
   * Connexion utilisateur
   * @route POST /api/auth/login
   */
  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      // Vérification des champs
      if (!email || !password) {
        return res.status(400).json({ message: 'Email et mot de passe requis.' });
      }

      // Recherche utilisateur
      const prospective = await Prospective.findOne({ where: { prospective_email: email } });
      if (!prospective) {
        return res.status(404).json({ message: 'Utilisateur non trouvé.' });
      }

      // Vérification du mot de passe (bcrypt)
      const isValid = await bcrypt.compare(password, prospective.prospective_password);
      if (!isValid) {
        return res.status(401).json({ message: 'Mot de passe incorrect.' });
      }

      // ✅ Stockage des infos de l'utilisateur dans la session
      req.session.prospectiveId = prospective.prospective_id;
      req.session.prospectiveEmail = prospective.prospective_email;

      res.status(200).json({
        message: 'Connexion réussie',
        prospective: {
          id: prospective.id,
          email: prospective.prospective_email,
          role: prospective.prospective_role,
          university: prospective.prospective_university
        }
      });
    } catch (error) {
      console.error('Erreur login:', error);
      res.status(500).json({ message: 'Erreur interne serveur' });
    }
  },

  /**
   * Déconnexion utilisateur
   * @route POST /api/auth/logout
   */
  logout: (req, res) => {
    req.session.destroy(err => {
      if (err) {
        console.error('Erreur logout:', err);
        return res.status(500).json({ message: 'Erreur lors de la déconnexion.' });
      }
      res.clearCookie('connect.sid');
      res.json({ message: 'Déconnexion réussie' });
    });
  },

  /**
   * Récupère les infos de l'utilisateur connecté
   * @route GET /api/auth/me
   */
  me: async (req, res) => {
    try {
      if (!req.session.prospectiveId) {
        return res.status(401).json({ message: 'Utilisateur non connecté.' });
      }

      const prospective = await Prospective.findByPk(req.session.prospectiveId, {
        attributes: ['id', 'prospective_email', 'prospective_role', 'prospective_university']
      });

      if (!prospective) {
        return res.status(404).json({ message: 'Utilisateur introuvable.' });
      }

      res.json({
        id: prospective.id,
        email: prospective.prospective_email,
        role: prospective.prospective_role,
        university: prospective.prospective_university
      });
    } catch (error) {
      console.error('Erreur me:', error);
      res.status(500).json({ message: 'Erreur interne serveur' });
    }
  }
};

module.exports = authController;
