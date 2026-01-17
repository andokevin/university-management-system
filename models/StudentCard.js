const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
  const StudentCard = sequelize.define('StudentCard', {
    card_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    card_student_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    card_qr_code: {
      type: DataTypes.TEXT
    },
    card_issue_date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    card_expiration_date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    card_status: {
      type: DataTypes.ENUM('Active', 'Inactive', 'Renouvelé', 'Perdu', 'Volé'),
      defaultValue: 'Active'
    },
    card_request_date: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    card_request_type: {
      type: DataTypes.ENUM('creation', 'Rénouvelement', 'Replacement'),
      defaultValue: 'creation'
    }
  }, {
    tableName: 'student_cards',
    timestamps: false
  });

  StudentCard.associate = function(models) {
    StudentCard.belongsTo(models.Student, { foreignKey: 'card_student_id', onDelete: 'CASCADE' });
  };

module.exports = StudentCard;