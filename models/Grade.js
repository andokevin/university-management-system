const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

  const Grade = sequelize.define('Grade', {
    grade_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    grade_student_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    grade_course_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    grade_registration_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    grade_continuous_assessment: {
      type: DataTypes.DECIMAL(4, 2)
    },
    grade_exam_grade: {
      type: DataTypes.DECIMAL(4, 2)
    },
    grade_course_average: {
      type: DataTypes.DECIMAL(4, 2)
    },
    grade_earned_credits: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    grade_session: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    grade_comments: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: 'grades',
    timestamps: false
  });

  Grade.associate = function(models) {
    Grade.belongsTo(models.Student, { foreignKey: 'grade_student_id', onDelete: 'CASCADE' });
    Grade.belongsTo(models.Course, { foreignKey: 'grade_course_id', onDelete: 'CASCADE' });
    Grade.belongsTo(models.StudentRegistration, { foreignKey: 'grade_registration_id', onDelete: 'CASCADE' });
  };  

  module.exports = Grade;