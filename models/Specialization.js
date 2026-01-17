const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

  const Specialization = sequelize.define('Specialization', {
    specialization_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    specialization_program_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    specialization_code: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    specialization_responsible_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    specialization_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    specialization_duration_years: {
      type: DataTypes.INTEGER,
      defaultValue: 3
    },
    specialization_total_credits: {
      type: DataTypes.INTEGER,
      defaultValue: 180
    },
    specialization_description: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: 'specializations',
    timestamps: false
  });

  Specialization.associate = function(models) {
    Specialization.belongsTo(models.Program, { foreignKey: 'specialization_program_id', onDelete: 'CASCADE' });
    Specialization.hasMany(models.Semester, { foreignKey: 'semester_specialization_id', onDelete: 'CASCADE' });
    Specialization.hasMany(models.StudentRegistration, { foreignKey: 'specialization_id', onDelete: 'CASCADE' });
    Specialization.belongsTo(models.Staff, { foreignKey: 'specialization_responsible_id', onDelete: 'CASCADE' });
    Specialization.hasMany(models.TeachingUnit, { foreignKey: 'unit_specialization_id', onDelete: 'CASCADE' });
  };

  module.exports = Specialization;