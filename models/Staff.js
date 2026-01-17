const {DataTypes} = require('sequelize');
const sequelize = require('../config/database');

    const Staff = sequelize.define('Staff', {
        staff_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        staff_person_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        staff_position: {
            type: DataTypes.ENUM('Directeur', 'Chef Mention', 'Responsable Scolarité', 'Responsable Parcours'
                ,'Service scolarité', 'Sécurité', 'Femme de menage'),
            allowNull: false
        },
        staff_university_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    }, {
        tableName: 'staff',
        timestamps: false
    });

    Staff.associate = function(models) {
        Staff.belongsTo(models.Person, { foreignKey: 'staff_person_id', onDelete: 'CASCADE' });
        Staff.belongsTo(models.University, { foreignKey: 'staff_university_id', onDelete: 'CASCADE' });
        Staff.hasOne(models.Program, { foreignKey: 'program_responsible_id', onDelete: 'CASCADE' });
        Staff.hasOne(models.Specialization, { foreignKey: 'specialization_responsible_id', onDelete: 'CASCADE' });
    };

module.exports = Staff;