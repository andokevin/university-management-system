const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

  const Prospective = sequelize.define('Prospective', {
    prospective_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    prospective_person_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true
    },
    prospective_hire_date: {
      type: DataTypes.DATE
    },
    prospective_university_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    prospective_status: {
      type: DataTypes.ENUM('Interessé', 'Aspirant', 'Admis', 'Non Admis'),
      defaultValue: 'Interessé'
    }
  }, {
    tableName: 'prospectives_students',
    timestamps: false
  });

  Prospective.associate = function(models) {
    Prospective.belongsTo(models.Person, { foreignKey: 'prospective_person_id', onDelete: 'CASCADE' });
    Prospective.belongsTo(models.University, { foreignKey: 'prospective_university_id', onDelete: 'CASCADE' });
  };

module.exports = Prospective;