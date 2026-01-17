const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

  const CourseTeacher = sequelize.define('CourseTeacher', {
    course_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false
    },
    teacher_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    academic_year: {
      type: DataTypes.STRING(9),
      allowNull: false
    },
    teaching_type: {
      type: DataTypes.ENUM('Titulaire',
    'Assistant',
    'Intervenant'),
      defaultValue: 'Titulaire'
    }
  }, {
    tableName: 'course_teachers',
    timestamps: false
  });

  CourseTeacher.associate = function(models) {
    CourseTeacher.belongsTo(models.Course, { foreignKey: 'course_id', onDelete: 'CASCADE' });
    CourseTeacher.belongsTo(models.Teacher, { foreignKey: 'teacher_id', onDelete: 'CASCADE' });
  };

  module.exports = CourseTeacher;