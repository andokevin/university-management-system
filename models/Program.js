const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');
  const Program = sequelize.define('Program', {
    program_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    program_university_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    proram_responsible_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    program_code: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    program_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    program_level: {
      type: DataTypes.ENUM('Licence', 'Master', 'Doctorat'),
      allowNull: false
    },
    program_field: {
      type: DataTypes.STRING(100)
    },
    program_description: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: 'programs',
    timestamps: false
  });

  Program.associate = function(models) {
    Program.belongsTo(models.University, { foreignKey: 'program_university_id', onDelete: 'CASCADE' });
    Program.hasMany(models.Specialization, { foreignKey: 'specialization_program_id', onDelete: 'CASCADE' });
    Program.belongsTo(models.Staff, { foreignKey: 'program_responsible_id', onDelete: 'CASCADE' });
  };

module.exports = Program;