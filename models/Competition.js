const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

  const Competition = sequelize.define('Competition', {
    competition_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    competition_university_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    competition_name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    competition_type: {
      type: DataTypes.ENUM('bachelor', 'master', 'license', 'phd', 'other'),
      allowNull: false
    },
    competition_opening_date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    competition_closing_date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    competition_application_fee: {
      type: DataTypes.DECIMAL(8, 2)
    },
    competition_description: {
      type: DataTypes.TEXT  
    },
    competition_status: {
      type: DataTypes.ENUM('Ouvert', 'Fermé', 'Encours', 'Annulé'),
      defaultValue: 'Ouvert'
    }
  }, {
    tableName: 'competitions',
    timestamps: false
  });

  Competition.associate = function(models) {
    Competition.belongsTo(models.University, { foreignKey: 'competition_university_id', onDelete: 'CASCADE' });
    Competition.hasMany(models.Application, { foreignKey: 'application_competition_id', onDelete: 'CASCADE' });
  };
module.exports = Competition;