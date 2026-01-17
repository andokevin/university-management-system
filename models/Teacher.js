const DataTypes =  require('sequelize').DataTypes;
const sequelize = require('../config/database');
    const Teacher = sequelize.define('Teacher', {
        teacher_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        teacher_person_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        teacher_main_university_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        teacher_academic_title: {
            type: DataTypes.STRING(100),
            allowNull: false
        }
    }, {
        tableName: 'teachers',
        timestamps: false
    });

    Teacher.associate = function(models) {
        Teacher.belongsTo(models.Person, { foreignKey: 'teacher_person_id', onDelete: 'CASCADE' });
        Teacher.belongsTo(models.University, { foreignKey: 'teacher_main_university_id', onDelete: 'CASCADE' });
        Teacher.hasMany(models.Course, { foreignKey: 'course_teacher_id', onDelete: 'CASCADE' });
    };

module.exports = Teacher;