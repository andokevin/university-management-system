const { Staff, Person, University } = require('../models');
const sequelize = require('../config/database');

class StaffService {
  async getAllStaff(filters = {}) {
    const whereClause = {};
    if (filters.staff_university_id) whereClause.staff_university_id = filters.staff_university_id;
    if (filters.staff_position) whereClause.staff_position = filters.staff_position;

    return await Staff.findAll({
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

  async getStaffById(staffId) {
    return await Staff.findByPk(staffId, {
      include: [
        { 
          model: Person,
          attributes: { exclude: ['created_at'] }
        },
        { 
          model: University,
          attributes: ['university_id', 'university_name', 'university_code']
        }
      ]
    });
  }

  async createStaff(staffData) {
    return await Staff.create(staffData);
  }

  async updateStaff(staffId, staffData) {
    const staff = await Staff.findByPk(staffId);
    if (!staff) {
      throw new Error('Staff not found');
    }
    await staff.update(staffData);
    return await this.getStaffById(staffId);
  }

  async deleteStaff(staffId) {
    const staff = await Staff.findByPk(staffId);
    if (!staff) {
      throw new Error('Staff not found');
    }
    await staff.destroy();
    return { deleted: true };
  }

  async getStaffByUniversity(universityId) {
    return await Staff.findAll({
      where: { staff_university_id: universityId },
      include: [
        { 
          model: Person,
          attributes: ['person_first_name', 'person_last_name', 'person_phone', 'person_email']
        },
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        }
      ],
      order: [[Person, 'person_last_name', 'ASC']]
    });
  }

  async getStaffByPosition(position) {
    return await Staff.findAll({
      where: { staff_position: position },
      include: [
        { 
          model: Person,
          attributes: ['person_first_name', 'person_last_name', 'person_phone', 'person_email']
        },
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        }
      ],
      order: [[Person, 'person_last_name', 'ASC']]
    });
  }
}

module.exports = new StaffService();
