// sync.js
const sequelize = require('./database');
const fs = require('fs');
const path = require('path');

const modelsDir = path.join(__dirname, '..', 'models');
fs.readdirSync(modelsDir)
  .filter(file => file.endsWith('.js'))
  .forEach(file => {
    require(path.join(modelsDir, file));
  });

console.log('🔄 Connexion à la base de données...');

(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Connexion à la base de données réussie !');

    console.log('🧩 Synchronisation des modèles...');

    await sequelize.sync({ alter: true }); 

    console.log('✅ Synchronisation réussie !');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de la synchronisation :', error.message);
    process.exit(1);
  }
})();
