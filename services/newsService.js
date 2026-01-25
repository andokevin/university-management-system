const { News, University, Sequelize } = require('../models');
const { Op } = Sequelize;

class NewsService {
  async getAllNews(filters = {}) {
    const whereClause = {};
    
    // Filtres optionnels
    if (filters.news_university) whereClause.news_university = filters.news_university;
    if (filters.news_type) whereClause.news_type = filters.news_type;
    if (filters.news_status) whereClause.news_status = filters.news_status;

    // Filtre par date
    if (filters.start_date && filters.end_date) {
      whereClause.news_publication_date = {
        [Op.between]: [filters.start_date, filters.end_date]
      };
    } else if (filters.start_date) {
      whereClause.news_publication_date = { [Op.gte]: filters.start_date };
    } else if (filters.end_date) {
      whereClause.news_publication_date = { [Op.lte]: filters.end_date };
    }

    // Filtre pour les actualités publiées seulement
    if (filters.published_only) {
      whereClause.news_status = 'published';
    }

    return await News.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_id', 'university_name', 'university_city']
        }
      ],
      order: [['news_publication_date', 'DESC']],
      limit: filters.limit || 100
    });
  }

  async getNewsById(newsId) {
    return await News.findByPk(newsId, {
      include: [
        { 
          model: University,
          attributes: ['university_id', 'university_name', 'university_city', 'university_email']
        }
      ]
    });
  }

  async createNews(newsData) {
    // Vérifier que l'université existe
    const university = await University.findByPk(newsData.news_university);
    if (!university) {
      throw new Error('University not found');
    }

    // Validation des données requises
    if (!newsData.news_title || !newsData.news_content || !newsData.news_type) {
      throw new Error('Title, content, and type are required');
    }

    // Limiter la longueur du titre
    if (newsData.news_title.length > 200) {
      throw new Error('Title must be less than 200 characters');
    }

    return await News.create(newsData);
  }

  async updateNews(newsId, newsData) {
    const news = await News.findByPk(newsId);
    if (!news) {
      throw new Error('News not found');
    }

    // Vérifier que l'université existe si elle est modifiée
    if (newsData.news_university) {
      const university = await University.findByPk(newsData.news_university);
      if (!university) {
        throw new Error('University not found');
      }
    }

    // Limiter la longueur du titre
    if (newsData.news_title && newsData.news_title.length > 200) {
      throw new Error('Title must be less than 200 characters');
    }

    return await news.update(newsData);
  }

  async deleteNews(newsId) {
    const news = await News.findByPk(newsId);
    if (!news) {
      throw new Error('News not found');
    }

    return await news.destroy();
  }

  async getNewsByUniversity(universityId, filters = {}) {
    const whereClause = { news_university: universityId };
    
    if (filters.news_type) whereClause.news_type = filters.news_type;
    if (filters.news_status) whereClause.news_status = filters.news_status;

    // Filtre par date
    if (filters.start_date && filters.end_date) {
      whereClause.news_publication_date = {
        [Op.between]: [filters.start_date, filters.end_date]
      };
    }

    // Par défaut, ne montrer que les actualités publiées pour le public
    if (filters.published_only === undefined) {
      whereClause.news_status = 'published';
    }

    return await News.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        }
      ],
      order: [['news_publication_date', 'DESC']],
      limit: filters.limit || 50
    });
  }

  async getNewsByType(newsType, universityId = null) {
    const whereClause = { 
      news_type: newsType,
      news_status: 'published' // Seulement les publiées pour le public
    };
    
    if (universityId) {
      whereClause.news_university = universityId;
    }

    return await News.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        }
      ],
      order: [['news_publication_date', 'DESC']],
      limit: 100
    });
  }

  async updateNewsStatus(newsId, status) {
    const news = await News.findByPk(newsId);
    if (!news) {
      throw new Error('News not found');
    }

    if (!['published', 'draft'].includes(status)) {
      throw new Error('Invalid status value');
    }

    // Si on publie une actualité, mettre à jour la date de publication
    const updateData = { news_status: status };
    if (status === 'published' && news.news_status === 'draft') {
      updateData.news_publication_date = new Date();
    }

    return await news.update(updateData);
  }

  async publishNews(newsId) {
    return await this.updateNewsStatus(newsId, 'published');
  }

  async unpublishNews(newsId) {
    return await this.updateNewsStatus(newsId, 'draft');
  }

  async getRecentNews(limit = 10, universityId = null) {
    const whereClause = { 
      news_status: 'published'
    };
    
    if (universityId) {
      whereClause.news_university = universityId;
    }

    return await News.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        }
      ],
      order: [['news_publication_date', 'DESC']],
      limit: limit
    });
  }

  async getFeaturedNews(universityId = null) {
    const whereClause = { 
      news_status: 'published'
    };
    
    if (universityId) {
      whereClause.news_university = universityId;
    }

    // Récupérer les dernières actualités de chaque type
    const featuredNews = await News.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        }
      ],
      order: [['news_publication_date', 'DESC']],
      limit: 9 // 3 par type
    });

    // Grouper par type
    const groupedByType = featuredNews.reduce((acc, news) => {
      if (!acc[news.news_type]) {
        acc[news.news_type] = [];
      }
      if (acc[news.news_type].length < 3) {
        acc[news.news_type].push(news);
      }
      return acc;
    }, {});

    return groupedByType;
  }

  async searchNews(searchTerm, filters = {}) {
    if (!searchTerm || searchTerm.length < 2) {
      throw new Error('Search term must be at least 2 characters long');
    }

    const whereClause = {
      [Op.or]: [
        { news_title: { [Op.like]: `%${searchTerm}%` } },
        { news_content: { [Op.like]: `%${searchTerm}%` } }
      ]
    };

    // Appliquer les filtres supplémentaires
    if (filters.news_university) whereClause.news_university = filters.news_university;
    if (filters.news_type) whereClause.news_type = filters.news_type;
    if (filters.news_status) whereClause.news_status = filters.news_status;

    // Par défaut, ne chercher que dans les actualités publiées
    if (filters.news_status === undefined) {
      whereClause.news_status = 'published';
    }

    return await News.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        }
      ],
      order: [['news_publication_date', 'DESC']],
      limit: 50
    });
  }

  async getNewsStats(universityId = null) {
    const whereClause = {};
    if (universityId) {
      whereClause.news_university = universityId;
    }

    const totalNews = await News.count({ where: whereClause });
    
    const statusStats = await News.findAll({
      attributes: [
        'news_status',
        [Sequelize.fn('COUNT', Sequelize.col('news_id')), 'count']
      ],
      where: whereClause,
      group: ['news_status'],
      raw: true
    });

    const typeStats = await News.findAll({
      attributes: [
        'news_type',
        [Sequelize.fn('COUNT', Sequelize.col('news_id')), 'count']
      ],
      where: whereClause,
      group: ['news_type'],
      raw: true
    });

    // Statistiques par mois
    const monthlyStats = await News.findAll({
      attributes: [
        [Sequelize.fn('DATE_FORMAT', Sequelize.col('news_publication_date'), '%Y-%m'), 'month'],
        [Sequelize.fn('COUNT', Sequelize.col('news_id')), 'count']
      ],
      where: whereClause,
      group: ['month'],
      order: [['month', 'DESC']],
      limit: 12,
      raw: true
    });

    // Dernière actualité publiée
    const latestNews = await News.findOne({
      where: { ...whereClause, news_status: 'published' },
      order: [['news_publication_date', 'DESC']],
      include: [
        { 
          model: University,
          attributes: ['university_name']
        }
      ]
    });

    return {
      total: totalNews,
      by_status: statusStats.reduce((acc, stat) => {
        acc[stat.news_status] = parseInt(stat.count);
        return acc;
      }, {}),
      by_type: typeStats.reduce((acc, stat) => {
        acc[stat.news_type] = parseInt(stat.count);
        return acc;
      }, {}),
      monthly_trend: monthlyStats,
      latest_news: latestNews ? {
        title: latestNews.news_title,
        publication_date: latestNews.news_publication_date,
        university: latestNews.University.university_name
      } : null
    };
  }

  async getUpcomingEvents(universityId = null, days = 30) {
    const whereClause = { 
      news_type: 'event',
      news_status: 'published'
    };
    
    if (universityId) {
      whereClause.news_university = universityId;
    }

    // Pour les événements, on peut extraire la date de l'événement du contenu
    // Cette méthode peut être adaptée selon la structure du contenu
    const events = await News.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        }
      ],
      order: [['news_publication_date', 'DESC']],
      limit: 50
    });

    // Filtrer les événements à venir (basé sur une logique métier)
    // Cette implémentation suppose que la date est dans le titre ou le contenu
    const upcomingEvents = events.filter(event => {
      // Logique de détection de date à venir - à adapter
      const content = event.news_content.toLowerCase();
      const hasFutureDate = this.detectFutureDate(content);
      return hasFutureDate;
    }).slice(0, 10); // Limiter à 10 événements

    return upcomingEvents;
  }

  async bulkUpdateNewsStatus(newsIds, status) {
    if (!['published', 'draft'].includes(status)) {
      throw new Error('Invalid status value');
    }

    const updateData = { news_status: status };
    
    // Si on publie, mettre à jour la date de publication
    if (status === 'published') {
      updateData.news_publication_date = new Date();
    }

    const result = await News.update(
      updateData,
      {
        where: {
          news_id: { [Op.in]: newsIds }
        }
      }
    );

    return {
      updatedCount: result[0],
      status: status
    };
  }

  async getNewsByDateRange(startDate, endDate, universityId = null) {
    const whereClause = {
      news_publication_date: {
        [Op.between]: [startDate, endDate]
      },
      news_status: 'published'
    };
    
    if (universityId) {
      whereClause.news_university = universityId;
    }

    return await News.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        }
      ],
      order: [['news_publication_date', 'DESC']]
    });
  }

  // Méthode utilitaire pour détecter les dates futures dans le contenu
  detectFutureDate(content) {
    // Implémentation basique - à améliorer selon les besoins
    const today = new Date();
    const nextMonth = new Date();
    nextMonth.setMonth(today.getMonth() + 1);
    
    // Recherche de motifs de date dans le contenu
    const datePatterns = [
      /\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g, // DD/MM/YYYY
      /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g,  // YYYY-MM-DD
    ];
    
    for (const pattern of datePatterns) {
      const matches = content.match(pattern);
      if (matches) {
        for (const match of matches) {
          try {
            const date = new Date(match);
            if (date > today && date <= nextMonth) {
              return true;
            }
          } catch (e) {
            // Ignorer les dates invalides
          }
        }
      }
    }
    
    return false;
  }

  async getTrainingOffers(universityId = null) {
    const whereClause = { 
      news_type: 'training_offer',
      news_status: 'published'
    };
    
    if (universityId) {
      whereClause.news_university = universityId;
    }

    return await News.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city', 'university_email']
        }
      ],
      order: [['news_publication_date', 'DESC']],
      limit: 20
    });
  }

  async incrementViewCount(newsId) {
    const news = await News.findByPk(newsId);
    if (!news) {
      throw new Error('News not found');
    }

    // Cette méthode suppose qu'un champ view_count existe
    // Si ce champ n'existe pas, il faudrait l'ajouter au modèle
    const currentViews = news.view_count || 0;
    return await news.update({ view_count: currentViews + 1 });
  }
}

module.exports = new NewsService();