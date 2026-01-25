const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const University = sequelize.define('University', {
  university_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  university_code: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  university_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  university_images:{
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  university_address: {
    type: DataTypes.TEXT
  },
  university_city: {
    type: DataTypes.STRING(50)
  },
  university_phone: {
    type: DataTypes.STRING(20)
  },
  university_email: {
    type: DataTypes.STRING(100)
  },
  university_status: {
    type: DataTypes.ENUM('Active', 'Inactive', 'En attente'),
    defaultValue: 'En attente'
  },
  university_registration_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  university_description: {
    type: DataTypes.TEXT
  },
  university_type: {
    type: DataTypes.ENUM('Public', 'Privé'),
    allowNull: false
  },
  university_province: {
    type: DataTypes.STRING(50),
    allowNull: false
  }
}, {
  tableName: 'universities',
  timestamps: false
});

University.associate = (models) => {
  University.hasMany(models.Prospective, { foreignKey: 'university_id', onDelete: 'CASCADE' });
  University.hasMany(models.Student, { foreignKey: 'student_university_id', onDelete: 'CASCADE' });
  University.hasMany(models.Program, { foreignKey: 'program_university_id', onDelete: 'CASCADE' });
  University.hasMany(models.News, { foreignKey: 'news_university_id', onDelete: 'CASCADE' });
  University.hasMany(models.Competition, { foreignKey: 'competition_university_id', onDelete: 'CASCADE' });
  University.hasMany(models.Establishment, { foreignKey: 'establishment_university_id', onDelete: 'CASCADE' });
  University.hasMany(models.Staff, { foreignKey: 'staff_university_id', onDelete: 'CASCADE' });
  University.hasMany(models.Teacher, { foreignKey: 'teacher_main_university_id', onDelete: 'CASCADE' });
};

module.exports = University;
