const { DataTypes } = require('sequelize');
const sequelize = require('../config/database'); // Assure-toi que c'est le bon chemin

const AnnualResult = sequelize.define('AnnualResult', {
  annual_result_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  registration_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  academic_year: {
    type: DataTypes.STRING(9),
    allowNull: false
  },
  annual_average: {
    type: DataTypes.DECIMAL(4, 2)
  },
  annual_credits_earned: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  board_decision: {
    type: DataTypes.ENUM('Admis', 'Redoublant', 'Autoriser à Passé')
  },
  honors: {
    type: DataTypes.ENUM('Mauvais','Inssuffisant', 'Moyen', 'Assez bien', 'Bien', 'Trés Bien', 'Honorable')
  },
  annual_ranking: {
    type: DataTypes.INTEGER
  }
}, {
  tableName: 'annual_results',
  timestamps: true
});

AnnualResult.associate = (models) => {
  AnnualResult.belongsTo(models.StudentRegistration, { foreignKey: 'registration_id',
    onDelete: 'CASCADE'
   });
};

module.exports = AnnualResult;
