const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

  const StudentRegistration = sequelize.define('StudentRegistration', {
    registration_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    student_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    specialization_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    academic_year: {
      type: DataTypes.STRING(9),
      allowNull: false
    },
    level: {
      type: DataTypes.ENUM('L1', 'L2', 'L3', 'M1', 'M2', 'D1', 'D2', 'D3'),
      allowNull: false
    },
    registration_status: {
      type: DataTypes.ENUM('Inscrit', 'Redoublant', 'Transfert', 'Abandonné'),
      defaultValue: 'Inscrit'
    },
    registration_date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    overall_average: {
      type: DataTypes.DECIMAL(4, 2)
    },
    earned_credits: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    board_decision: {
      type: DataTypes.ENUM('Admis', 'Redoublant', 'Autorisé à passer', 'Exlu'),
    }
  }, {
    tableName: 'student_registrations',
    timestamps: false
  });

  StudentRegistration.associate = function(models) {
    StudentRegistration.belongsTo(models.Student, { foreignKey: 'student_id', onDelete: 'CASCADE' });
    StudentRegistration.belongsTo(models.Specialization, { foreignKey: 'specialization_id', onDelete: 'CASCADE' });
    StudentRegistration.hasMany(models.Grade, { foreignKey: 'grade_registration_id', onDelete: 'CASCADE' });
    StudentRegistration.hasMany(models.SemesterResult, { foreignKey: 'registration_id', onDelete: 'CASCADE' });
    StudentRegistration.hasMany(models.AnnualResult, { foreignKey: 'registration_id', onDelete: 'CASCADE' });
  };

module.exports = StudentRegistration;