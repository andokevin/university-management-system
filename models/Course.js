const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

  const Course = sequelize.define('Course', {
    course_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
      course_unit_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
    course_code: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    course_name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    course_total_hours: {
      type: DataTypes.INTEGER
    },
    course_lecture_hours: {
      type: DataTypes.INTEGER
    },
    course_tutorial_hours: {
      type: DataTypes.INTEGER
    },
    course_practical_hours: {
      type: DataTypes.INTEGER
    },
    course_coefficient: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: false
    },
    course_credits: {
      type: DataTypes.INTEGER,
      defaultValue: 3
    }
  }, {
    tableName: 'courses',
    timestamps: false
  });

  Course.associate = function(models) {
    Course.belongsTo(models.TeachingUnit, { foreignKey: 'course_unit_id', onDelete: 'CASCADE' });
    Course.belongsTo(models.Teacher, { foreignKey: 'course_teacher_id', onDelete: 'CASCADE' });
    Course.hasMany(models.Grade, { foreignKey: 'grade_course_id', onDelete: 'CASCADE' });
  };

  module.exports = Course;