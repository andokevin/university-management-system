const newsService = require('../services/newsService');

class NewsController {
  // GET /api/news - Récupérer toutes les actualités
  async getAllNews(req, res) {
    try {
      const filters = {
        news_university_id: req.query.university_id,
        news_type: req.query.type,
        news_status: req.query.status,
        start_date: req.query.start_date,
        end_date: req.query.end_date,
        published_only: req.query.published_only === 'true',
        limit: req.query.limit ? parseInt(req.query.limit) : undefined
      };

      // Nettoyer les filtres undefined
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const news = await newsService.getAllNews(filters);
      
      res.json({
        success: true,
        data: news,
        count: news.length,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/news/:id - Récupérer une actualité par ID
  async getNewsById(req, res) {
    try {
      const news = await newsService.getNewsById(req.params.id);
      
      if (!news) {
        return res.status(404).json({
          success: false,
          error: 'News not found'
        });
      }

      res.json({
        success: true,
        data: news
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/news - Créer une nouvelle actualité
  async createNews(req, res) {
    try {
      const newsData = {
        news_university_id: req.body.university_id,
        news_title: req.body.title,
        news_content: req.body.content,
        news_type: req.body.type,
        news_status: req.body.status || 'draft'
      };

      // Validation des données requises
      if (!newsData.news_university || !newsData.news_title || !newsData.news_content || !newsData.news_type) {
        return res.status(400).json({
          success: false,
          error: 'university_id, title, content, and type are required'
        });
      }

      const news = await newsService.createNews(newsData);
      
      res.status(201).json({
        success: true,
        message: 'News created successfully',
        data: news
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // PUT /api/news/:id - Mettre à jour une actualité
  async updateNews(req, res) {
    try {
      const newsData = { ...req.body };
      delete newsData.news_id; // Empêcher la modification de l'ID

      const news = await newsService.updateNews(req.params.id, newsData);
      
      res.json({
        success: true,
        message: 'News updated successfully',
        data: news
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // DELETE /api/news/:id - Supprimer une actualité
  async deleteNews(req, res) {
    try {
      await newsService.deleteNews(req.params.id);
      
      res.json({
        success: true,
        message: 'News deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/news/university/:universityId - Récupérer les actualités d'une université
  async getNewsByUniversity(req, res) {
    try {
      const filters = {
        news_type: req.query.type,
        news_status: req.query.status,
        start_date: req.query.start_date,
        end_date: req.query.end_date,
        published_only: req.query.published_only === 'true',
        limit: req.query.limit ? parseInt(req.query.limit) : undefined
      };

      const news = await newsService.getNewsByUniversity(req.params.universityId, filters);
      
      res.json({
        success: true,
        data: news,
        count: news.length,
        university_id: req.params.universityId,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/news/type/:type - Récupérer les actualités par type
  async getNewsByType(req, res) {
    try {
      const universityId = req.query.university_id;
      const news = await newsService.getNewsByType(req.params.type, universityId);
      
      res.json({
        success: true,
        data: news,
        count: news.length,
        type: req.params.type,
        filters: universityId ? { university_id: universityId } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // PATCH /api/news/:id/status - Mettre à jour le statut d'une actualité
  async updateNewsStatus(req, res) {
    try {
      const { status } = req.body;
      
      if (!['published', 'draft'].includes(status)) {
        return res.status(400).json({
          success: false,
          error: 'Status must be "published" or "draft"'
        });
      }

      const news = await newsService.updateNewsStatus(req.params.id, status);
      
      res.json({
        success: true,
        message: `News status updated to ${status}`,
        data: news
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/news/:id/publish - Publier une actualité
  async publishNews(req, res) {
    try {
      const news = await newsService.publishNews(req.params.id);
      
      res.json({
        success: true,
        message: 'News published successfully',
        data: news
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/news/:id/unpublish - Dépublier une actualité
  async unpublishNews(req, res) {
    try {
      const news = await newsService.unpublishNews(req.params.id);
      
      res.json({
        success: true,
        message: 'News unpublished successfully',
        data: news
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/news/recent/list - Récupérer les actualités récentes
  async getRecentNews(req, res) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit) : 10;
      const universityId = req.query.university_id;
      const news = await newsService.getRecentNews(limit, universityId);
      
      res.json({
        success: true,
        data: news,
        count: news.length,
        limit: limit,
        filters: universityId ? { university_id: universityId } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/news/featured/list - Récupérer les actualités en vedette
  async getFeaturedNews(req, res) {
    try {
      const universityId = req.query.university_id;
      const featuredNews = await newsService.getFeaturedNews(universityId);
      
      res.json({
        success: true,
        data: featuredNews
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/news/search/:term - Rechercher des actualités
  async searchNews(req, res) {
    try {
      const { term } = req.params;
      const filters = {
        news_university_id: req.query.university_id,
        news_type: req.query.type,
        news_status: req.query.status
      };
      
      if (!term || term.length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Search term must be at least 2 characters long'
        });
      }

      const news = await newsService.searchNews(term, filters);
      
      res.json({
        success: true,
        data: news,
        count: news.length,
        searchTerm: term
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/news/stats/overview - Récupérer les statistiques des actualités
  async getNewsStats(req, res) {
    try {
      const universityId = req.query.university_id;
      const stats = await newsService.getNewsStats(universityId);
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/news/events/upcoming - Récupérer les événements à venir
  async getUpcomingEvents(req, res) {
    try {
      const universityId = req.query.university_id;
      const days = req.query.days ? parseInt(req.query.days) : 30;
      const events = await newsService.getUpcomingEvents(universityId, days);
      
      res.json({
        success: true,
        data: events,
        count: events.length,
        days: days,
        filters: universityId ? { university_id: universityId } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/news/bulk-update-status - Mettre à jour le statut de plusieurs actualités
  async bulkUpdateNewsStatus(req, res) {
    try {
      const { news_ids, status } = req.body;
      
      if (!news_ids || !Array.isArray(news_ids) || news_ids.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'news_ids array is required and must not be empty'
        });
      }

      if (!status) {
        return res.status(400).json({
          success: false,
          error: 'status is required'
        });
      }

      const result = await newsService.bulkUpdateNewsStatus(news_ids, status);
      
      res.json({
        success: true,
        message: `Successfully updated ${result.updatedCount} news items to ${status}`,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/news/date-range - Récupérer les actualités par plage de dates
  async getNewsByDateRange(req, res) {
    try {
      const { start_date, end_date } = req.query;
      const universityId = req.query.university_id;
      
      if (!start_date || !end_date) {
        return res.status(400).json({
          success: false,
          error: 'start_date and end_date are required'
        });
      }

      const news = await newsService.getNewsByDateRange(start_date, end_date, universityId);
      
      res.json({
        success: true,
        data: news,
        count: news.length,
        date_range: {
          start_date,
          end_date
        },
        filters: universityId ? { university_id: universityId } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/news/training-offers/list - Récupérer les offres de formation
  async getTrainingOffers(req, res) {
    try {
      const universityId = req.query.university_id;
      const offers = await newsService.getTrainingOffers(universityId);
      
      res.json({
        success: true,
        data: offers,
        count: offers.length,
        filters: universityId ? { university_id: universityId } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/news/:id/view - Incrémenter le compteur de vues
  async incrementViewCount(req, res) {
    try {
      const news = await newsService.incrementViewCount(req.params.id);
      
      res.json({
        success: true,
        message: 'View count incremented',
        data: news
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new NewsController();