const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
  const TeachingUnit = sequelize.define('TeachingUnit', {
    unit_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    unit_semester_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    unit_specialization_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    unit_code: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    unit_name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    unit_credits: {
      type: DataTypes.INTEGER,
      defaultValue: 6
    },
    unit_type: {
      type: DataTypes.ENUM('Fondamental', 'Méthodologique', 'Transversale', 'Optionnelle'),
    }
  }, {
    tableName: 'teaching_units',
    timestamps: false
  });

  TeachingUnit.associate = function(models) {
    TeachingUnit.belongsTo(models.Specialization, { foreignKey: 'unit_specialization_id', onDelete: 'CASCADE' });
    TeachingUnit.belongsTo(models.Semester, { foreignKey: 'unit_semester_id', onDelete: 'CASCADE' });
    TeachingUnit.hasMany(models.Course, { foreignKey: 'course_unit_id', onDelete: 'CASCADE' });
  };

module.exports = TeachingUnit;