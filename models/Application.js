const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
  const Application = sequelize.define('Application', {
    application_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    application_prospective_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    application_competition: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    application_date: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    application_status: {
      type: DataTypes.ENUM('En Attente', 'Non Admis', 'Admis'),
      defaultValue: 'En Attente'
    },
    application_file: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: 'applications',
    timestamps: false
  });

  Application.associate = function(models) {
    Application.belongsTo(models.Prospective, { foreignKey: 'application_prospective_id', onDelete: 'CASCADE' });
    Application.belongsTo(models.Competition, { foreignKey: 'application_competition', onDelete: 'CASCADE' });
  };

module.exports = Application;