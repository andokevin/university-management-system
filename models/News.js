const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

  const News = sequelize.define('News', {
    news_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    news_university_id_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    news_title: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    news_content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    news_publication_date: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    news_type: {
      type: DataTypes.ENUM('information', 'event', 'training_offer'),
      allowNull: false
    },
    news_status: {
      type: DataTypes.ENUM('Publié', 'creé', 'brouillon'),
      defaultValue: 'brouillon'
    },
    news_images:{
      types: DataTypes.STRING(255),
      allowNull: true
    },
    news_target: {
      type: DataTypes.ENUM('Public', 'Université', 'Parcours', 'Mention', 'Ecole', 'Staff'),
      allowNull: false
    },
  }, {
    tableName: 'news',
    timestamps: false
  });

  News.associate = function(models) {
    News.belongsTo(models.University, { foreignKey: 'news_university_id', onDelete: 'CASCADE' });
  };

module.exports = News;