const { University, Prospective, Student, Program, News, Competition, Sequelize } = require('../models');
const { Op } = Sequelize;

class UniversityService {
  async getAllUniversities(filters = {}) {
    const whereClause = {};
    
    // Filtres optionnels
    if (filters.university_status) whereClause.university_status = filters.university_status;
    if (filters.university_city) whereClause.university_city = { [Op.like]: `%${filters.university_city}%` };

    return await University.findAll({
      where: whereClause,
      order: [['university_name', 'ASC']]
    });
  }

  async getUniversityIdByProspectiveId(prospectiveId) {
    const prospective = await Prospective.findByPk(prospectiveId);
    return prospective ? prospective.prospective_university_id : null;
  }

  async getUniversityIdByName(universityName) {
    const university = await University.findOne({
      where: { university_name: universityName }
    });
    return university ? university.university_id : null;
  }

  async getUniversityById(universityId) {
    return await University.findByPk(universityId, {
      include: [
        { 
          model: Prospective, 
          attributes: ['prospective_id', 'prospective_first_name', 'prospective_last_name', 'prospective_email', 'prospective_role', 'prospective_status'],
          limit: 10
        },
        { 
          model: Student,
          attributes: ['student_id', 'student_number', 'student_status'],
          limit: 10
        },
        { 
          model: Program,
          attributes: ['program_id', 'program_name', 'program_code', 'level'],
          limit: 10
        },
        {
          model: News,
          attributes: ['news_id', 'title', 'news_type', 'publication_date'],
          where: { status: 'published' },
          limit: 5,
          order: [['publication_date', 'DESC']]
        },
        {
          model: Competition,
          attributes: ['competition_id', 'competition_name', 'competition_type', 'status'],
          where: { status: 'open' },
          limit: 5
        }
      ]
    });
  }

  async createUniversity(universityData) {
    // Vérifier si le code université existe déjà
    const existingUniversity = await University.findOne({
      where: {
        [Op.or]: [
          { university_code: universityData.university_code },
          { university_email: universityData.university_email }
        ]
      }
    });

    if (existingUniversity) {
      throw new Error('University code or email already exists');
    }

    return await University.create(universityData);
  }

  async updateUniversity(universityId, universityData) {
    const university = await University.findByPk(universityId);
    if (!university) {
      throw new Error('University not found');
    }

    // Vérifier les doublons (sauf pour l'université actuelle)
    if (universityData.university_code || universityData.university_email) {
      const whereCondition = {
        university_id: { [Op.ne]: universityId }
      };

      if (universityData.university_code) {
        whereCondition.university_code = universityData.university_code;
      }
      if (universityData.university_email) {
        whereCondition.university_email = universityData.university_email;
      }

      const existingUniversity = await University.findOne({ where: whereCondition });
      if (existingUniversity) {
        throw new Error('University code or email already exists for another university');
      }
    }

    return await university.update(universityData);
  }

  async deleteUniversity(universityId) {
    const university = await University.findByPk(universityId);
    if (!university) {
      throw new Error('University not found');
    }

    // Vérifier les dépendances
    const prospectiveCount = await Prospective.count({ where: { university_id: universityId } });
    const studentCount = await Student.count({ where: { university_id: universityId } });
    const programCount = await Program.count({ where: { university_id: universityId } });

    if (prospectiveCount > 0 || studentCount > 0 || programCount > 0) {
      throw new Error('Cannot delete university with associated prospectives, students, or programs');
    }

    return await university.destroy();
  }

  async getUniversityByCode(universityCode) {
    return await University.findOne({ 
      where: { university_code: universityCode },
      include: [
        { model: Program, attributes: ['program_id', 'program_name', 'level'] }
      ]
    });
  }

  async getUniversitiesByCity(city) {
    return await University.findAll({
      where: { 
        university_city: { [Op.like]: `%${city}%` }
      },
      include: [
        { 
          model: Program,
          attributes: ['program_id', 'program_name', 'level']
        }
      ],
      order: [['university_name', 'ASC']]
    });
  }

  async updateUniversityStatus(universityId, status) {
    const university = await University.findByPk(universityId);
    if (!university) {
      throw new Error('University not found');
    }

    if (!['active', 'inactive', 'pending'].includes(status)) {
      throw new Error('Invalid status value');
    }

    return await university.update({ university_status: status });
  }

  async getUniversityStats(universityId) {
    const university = await University.findByPk(universityId);
    if (!university) {
      throw new Error('University not found');
    }

    const [
      studentCount,
      activeStudentCount,
      prospectiveCount,
      activeProspectiveCount,
      programCount,
      newsCount,
      competitionCount
    ] = await Promise.all([
      Student.count({ where: { university_id: universityId } }),
      Student.count({ where: { university_id: universityId, student_status: 'active' } }),
      Prospective.count({ where: { university_id: universityId } }),
      Prospective.count({ where: { university_id: universityId, prospective_status: 'active' } }),
      Program.count({ where: { university_id: universityId } }),
      News.count({ where: { university_id: universityId } }),
      Competition.count({ where: { university_id: universityId } })
    ]);

    // Statistiques par rôle des utilisateurs
    const prospectiveRoleStats = await Prospective.findAll({
      attributes: [
        'prospective_role',
        [Sequelize.fn('COUNT', Sequelize.col('prospective_id')), 'count']
      ],
      where: { university_id: universityId },
      group: ['prospective_role'],
      raw: true
    });

    // Statistiques par niveau de programme
    const programLevelStats = await Program.findAll({
      attributes: [
        'level',
        [Sequelize.fn('COUNT', Sequelize.col('program_id')), 'count']
      ],
      where: { university_id: universityId },
      group: ['level'],
      raw: true
    });

    return {
      university: {
        university_id: university.university_id,
        university_name: university.university_name,
        university_status: university.university_status
      },
      counts: {
        students: studentCount,
        activeStudents: activeStudentCount,
        prospectives: prospectiveCount,
        activeProspectives: activeProspectiveCount,
        programs: programCount,
        news: newsCount,
        competitions: competitionCount
      },
      statistics: {
        prospectiveRoles: prospectiveRoleStats.reduce((acc, stat) => {
          acc[stat.prospective_role] = parseInt(stat.count);
          return acc;
        }, {}),
        programLevels: programLevelStats.reduce((acc, stat) => {
          acc[stat.level] = parseInt(stat.count);
          return acc;
        }, {})
      }
    };
  }
  
  async getNationalStats() {
    const totalUniversities = await University.count();
    const activeUniversities = await University.count({ 
      where: { university_status: 'active' } 
    });
    
    const universityByStatus = await University.findAll({
      attributes: [
        'university_status',
        [Sequelize.fn('COUNT', Sequelize.col('university_id')), 'count']
      ],
      group: ['university_status'],
      raw: true
    });

    const universitiesByCity = await University.findAll({
      attributes: [
        'university_city',
        [Sequelize.fn('COUNT', Sequelize.col('university_id')), 'count']
      ],
      group: ['university_city'],
      order: [[Sequelize.fn('COUNT', Sequelize.col('university_id')), 'DESC']],
      limit: 10,
      raw: true
    });

    // Statistiques globales
    const totalStudents = await Student.count();
    const totalProspectives = await Prospective.count();
    const totalPrograms = await Program.count();

    return {
      overview: {
        totalUniversities,
        activeUniversities,
        totalStudents,
        totalProspectives,
        totalPrograms
      },
      universityStatus: universityByStatus.reduce((acc, stat) => {
        acc[stat.university_status] = parseInt(stat.count);
        return acc;
      }, {}),
      topCities: universitiesByCity
    };
  }

  async searchUniversities(searchTerm) {
    if (!searchTerm || searchTerm.length < 2) {
      throw new Error('Search term must be at least 2 characters long');
    }

    return await University.findAll({
      where: {
        [Op.or]: [
          { university_name: { [Op.like]: `%${searchTerm}%` } },
          { university_code: { [Op.like]: `%${searchTerm}%` } },
          { university_city: { [Op.like]: `%${searchTerm}%` } },
          { university_email: { [Op.like]: `%${searchTerm}%` } }
        ]
      },
      include: [
        { 
          model: Program,
          attributes: ['program_id', 'program_name', 'level'],
          limit: 3
        }
      ],
      limit: 20,
      order: [['university_name', 'ASC']]
    });
  }

  async getUniversityPrograms(universityId) {
    const university = await University.findByPk(universityId, {
      include: [
        {
          model: Program,
          include: [
            {
              model: Specialization,
              include: ['Semester']
            }
          ]
        }
      ]
    });

    if (!university) {
      throw new Error('University not found');
    }

    return university.Programs;
  }

  async activateUniversity(universityId) {
    const university = await University.findByPk(universityId);
    if (!university) {
      throw new Error('University not found');
    }

    // Vérifier que l'université a au moins un programme
    const programCount = await Program.count({ where: { university_id: universityId } });
    if (programCount === 0) {
      throw new Error('University must have at least one program to be activated');
    }

    return await university.update({ 
      university_status: 'active',
      university_registration_date: new Date()
    });
  }

 

  async getUniversityProspectivesByRole(universityId, role = null) {
    const whereClause = { university_id: universityId };
    if (role) {
      whereClause.prospective_role = role;
    }

    return await Prospective.findAll({
      where: whereClause,
      include: [
        { 
          model: Person,
          attributes: ['first_name', 'last_name', 'personal_email', 'phone']
        }
      ],
      order: [['prospective_last_name', 'ASC']]
    });
  }
}

module.exports = new UniversityService();