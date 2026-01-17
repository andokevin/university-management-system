const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
  const AuditLog = sequelize.define('AuditLog', {
    audit_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    person_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    action: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    table_name: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    record_id: {
      type: DataTypes.INTEGER
    },
    old_value: {
      type: DataTypes.TEXT
    },
    new_value: {
      type: DataTypes.TEXT
    },
    action_date: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    ip_address: {
      type: DataTypes.STRING(45)
    }
  }, {
    tableName: 'audit_logs',
    timestamps: false
  });

  AuditLog.associate = function(models) {
    AuditLog.belongsTo(models.Prospective, { foreignKey: 'person_id', onDelete: 'CASCADE' });
  };

module.exports = AuditLog;