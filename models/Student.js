const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

  const Student = sequelize.define('Student', {
    student_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    student_person_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true
    },
    student_university_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    student_number: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    student_academic_email: {
      type: DataTypes.STRING(100),
      unique: true
    },
    student_admission_date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    student_status: {
      type: DataTypes.ENUM('Active', 'Diplomé', 'Abandonné', 'Exclu', 'Transferé', 'Suspendu'),
      defaultValue: 'Active'
    },
    student_admission_type: {
      type: DataTypes.ENUM('Régulier', 'Transfert', 'International', 'Réintégration'),
      defaultValue: 'Régulier'
    },
    student_high_school_origin: {
      type: DataTypes.STRING(100)
    },
    student_baccalaureate_year: {
      type: DataTypes.INTEGER
    },
    student_baccalaureate_series: {
      type: DataTypes.STRING(50)
    }
  }, {
    tableName: 'students',
    timestamps: false
  });

  Student.associate = function(models) {
    Student.belongsTo(models.Person, { foreignKey: 'student_person_id', onDelete: 'CASCADE' });
    Student.belongsTo(models.University, { foreignKey: 'student_university_id', onDelete: 'CASCADE' });
    Student.hasOne(models.StudentCard, { foreignKey: 'card_student_id', onDelete: 'CASCADE' });
    Student.hasMany(models.StudentRegistration, { foreignKey: 'student_id', onDelete: 'CASCADE' });
    Student.hasMany(models.Grade, { foreignKey: 'grade_student_id', onDelete: 'CASCADE' });
  };
module.exports = Student;