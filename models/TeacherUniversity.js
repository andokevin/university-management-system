const sequelize = require('../config/database');
const { DataTypes } = require('sequelize');

const TeacherUniversity = sequelize.define('TeacherUniversity', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  teacher_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  university_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  academic_year: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  contrat_start_at: {
    type: DataTypes.DATE,
    allowNull: false
  },
  contrat_end_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
}, {
  tableName: 'teacher_universities',
  timestamps: false
});

TeacherUniversity.associate = function(models) {
  TeacherUniversity.belongsTo(models.Teacher, { foreignKey: 'teacher_id', onDelete: 'CASCADE' });
  TeacherUniversity.belongsTo(models.University, { foreignKey: 'university_id', onDelete: 'CASCADE' });
};

module.exports = TeacherUniversity;