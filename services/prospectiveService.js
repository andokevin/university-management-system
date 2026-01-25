const { Prospective, Person, University, Course } = require('../models');

class ProspectiveService {
  async createProspectiveWithPerson(prospectiveData, personData) {
    const transaction = await sequelize.transaction();
    
    try {
      // 1. Créer la personne
      const person = await Person.create({
        ...personData,
        person_type: 'staff'
      }, { transaction });

      // 2. Créer l'utilisateur
      const prospective = await Prospective.create({
        ...prospectiveData,
        person_id: person.person_id
      }, { transaction });

      await transaction.commit();
      
      return await Prospective.findByPk(prospective.prospective_id, {
        include: [
          { model: Person },
          { model: University }
        ]
      });
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getProspectiveWithDetails(prospectiveId) {
    return await Prospective.findByPk(prospectiveId, {
      include: [
        { 
          model: Person,
          attributes: { exclude: ['created_at'] }
        },
        { 
          model: University,
          attributes: ['university_id', 'university_name', 'university_code']
        },
        {
          model: Course,
          attributes: ['course_id', 'course_code', 'course_name'],
          include: ['TeachingUnit']
        }
      ]
    });
  }

  async getAllProspectivesWithDetails(filters = {}) {
    const whereClause = {};
    if (filters.university_id) whereClause.university_id = filters.university_id;
    if (filters.prospective_role) whereClause.prospective_role = filters.prospective_role;
    if (filters.prospective_status) whereClause.prospective_status = filters.prospective_status;

    return await Prospective.findAll({
      where: whereClause,
      include: [
        { 
          model: Person,
          attributes: ['person_first_name', 'person_last_name', 'person_birth_date', 'person_phone', 'person_email']
        },
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        }
      ],
      order: [[Person, 'person_last_name', 'ASC']]
    });
  }

  async updateProspectiveWithPerson(prospectiveId, prospectiveData, personData) {
    const transaction = await sequelize.transaction();
    
    try {
      const prospective = await Prospective.findByPk(prospectiveId, { transaction });
      if (!prospective) {
        throw new Error('Prospective not found');
      }

      // Mettre à jour l'utilisateur
      if (Object.keys(prospectiveData).length > 0) {
        await prospective.update(prospectiveData, { transaction });
      }

      // Mettre à jour la personne
      if (Object.keys(personData).length > 0) {
        const person = await Person.findByPk(prospective.person_id, { transaction });
        await person.update(personData, { transaction });
      }

      await transaction.commit();
      return await this.getProspectiveWithDetails(prospectiveId);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getProspectiveByEmployeeId(employeeId) {
    return await Prospective.findOne({
      where: { employee_id: employeeId },
      include: [
        { model: Person },
        { model: University }
      ]
    });
  }


  async getProspectiveStats() {
    const total_prospectives = await Prospective.count();

    const statusRows = await Prospective.findAll({
      attributes: ['prospective_status', [sequelize.fn('COUNT', sequelize.col('prospective_id')), 'count']],
      group: ['prospective_status'],
      raw: true
    });

    const roleRows = await Prospective.findAll({
      attributes: ['prospective_role', [sequelize.fn('COUNT', sequelize.col('prospective_id')), 'count']],
      group: ['prospective_role'],
      raw: true
    });

    const universityRows = await Prospective.findAll({
      attributes: ['university_id', [sequelize.fn('COUNT', sequelize.col('prospective_id')), 'count']],
      include: [{ model: University, attributes: ['university_name'] }],
      group: ['Prospective.university_id', 'University.university_id', 'University.university_name'],
      raw: true
    });

    const by_status = {};
    statusRows.forEach(r => { by_status[r.prospective_status ?? 'unknown'] = parseInt(r.count, 10); });

    const by_role = {};
    roleRows.forEach(r => { by_role[r.prospective_role ?? 'unknown'] = parseInt(r.count, 10); });

    const by_university = universityRows.map(r => ({
      university_id: r.university_id,
      university_name: r['University.university_name'] ?? null,
      count: parseInt(r.count, 10)
    }));

    return {
      total_prospectives,
      by_status,
      by_role,
      by_university
    };
  }

  // legacy / alternative name to satisfy callers expecting singular
  async getProspectiveStat() {
    return await this.getProspectiveStats();
  }
}

module.exports = new ProspectiveService();