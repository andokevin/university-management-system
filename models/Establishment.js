const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Establishment = sequelize.define('Establishment', {
  establishment_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  establishment_code: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  establishment_address: {
    type: DataTypes.STRING,
    allowNull: true
  },
  establishment_mail: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  establishment_phone: {
    type: DataTypes.STRING,
    allowNull: true
  },
  establishment_university_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  establishment_type: {
    type: DataTypes.ENUM('Faculte', 'Ecole'),
    allowNull: false
  }
}, {
  tableName: 'establishments',
  timestamps: true
});

// ✅ ASSOCIATIONS ICI UNIQUEMENT
Establishment.associate = (models) => {
  Establishment.belongsTo(models.University, {
    foreignKey: 'establishment_university_id',
    onDelete: 'CASCADE'
  });
};

module.exports = Establishment;
