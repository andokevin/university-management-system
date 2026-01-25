const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

  const Person = sequelize.define('Person', {
    person_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    person_type: {
      type: DataTypes.ENUM('Etudiant', 'staff Administratif', 'Aspirant', 'Enseignant'),
      allowNull: false
    },
    person_first_name: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    person_last_name: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    person_image:{
      type: DataTypes.STRING(255),
      allowNull: true
    },
    person_birth_date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    person_birth_place: {
      type: DataTypes.STRING(100)
    },
    person_nationality: {
      type: DataTypes.STRING(50)
    },
    person_address: {
      type: DataTypes.TEXT
    },
    person_phone: {
      type: DataTypes.STRING(20)
    },
    person__email: {
      type: DataTypes.STRING(100)
    },
    person_password: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    person_gender: {
      type: DataTypes.ENUM('M', 'F', 'Autre')
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'persons',
    timestamps: false
  });

  Person.associate = function(models) {
    Person.hasOne(models.Prospective, { foreignKey: 'prospective_person_id', onDelete: 'CASCADE' });
    Person.hasOne(models.Student, { foreignKey: 'student_person_id', onDelete: 'CASCADE' });
    Person.hasOne(models.Staff, { foreignKey: 'staff_person_id', onDelete: 'CASCADE' });
    Person.hasMany(models.AuditLog, { foreignKey: 'person_id', onDelete: 'CASCADE' });
    Person.hasOne(models.Teacher, { foreignKey: 'teacher_person_id', onDelete: 'CASCADE' });
  };

  module.exports = Person;