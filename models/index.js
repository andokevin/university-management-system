const fs = require('fs');
const path = require('path');
const { Sequelize } = require('sequelize');
const sequelize = require('../config/database');

const models = {};
const basename = path.basename(__filename);

// Charger tous les modèles
fs.readdirSync(__dirname)
  .filter(file => file !== basename && file.endsWith('.js'))
  .forEach(file => {
    const model = require(path.join(__dirname, file));
    models[model.name] = model;
  });

// Créer les associations
Object.keys(models).forEach(modelName => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

models.sequelize = sequelize;
models.Sequelize = Sequelize;

// Fonction async pour le sync
async function syncDatabase() {
  try {
    // Désactiver temporairement les contraintes FK pour drop et resync
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
    await sequelize.sync({ force: true }); // force: true supprime et recrée toutes les tables
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('Database & tables synced!');
  } catch (err) {
    console.error('Error syncing database:', err);
  }
}

syncDatabase(); // On appelle la fonction async

module.exports = models;
