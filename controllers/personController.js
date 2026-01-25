const personService = require('../services/personService');
const { Op } = require('sequelize');

class PersonController {
  // GET /api/persons/:id - Récupérer une personne par ID
  async getPersonById(req, res) {
    try {
      const person = await personService.getPersonById(req.params.id);
      
      if (!person) {
        return res.status(404).json({
          success: false,
          error: 'Person not found'
        });
      }

      res.json({
        success: true,
        data: person
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/persons/national-id/:nationalId - Récupérer une personne par ID national
  async getPersonByNationalId(req, res) {
    try {
      const person = await personService.findPersonByNationalId(req.params.nationalId);
      
      if (!person) {
        return res.status(404).json({
          success: false,
          error: 'Person not found'
        });
      }

      res.json({
        success: true,
        data: person
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/persons - Créer une nouvelle personne
  async createPerson(req, res) {
    try {
      const personData = {
        person_type: req.body.person_type,
        person_first_name: req.body.person_first_name,
        person_last_name: req.body.person_last_name,
        person_birth_date: req.body.person_birth_date,
        person_birth_place: req.body.person_birth_place,
        person_nationality: req.body.nperson_ationality,
        person_address: req.body.person_address,
        phone: req.body.person_phone,
        person_email: req.body.person_email,
        person_gender: req.body.person_gender
      };

      // Validation des données requises
      if (!personData.person_type || !personData.first_name || !personData.last_name) {
        return res.status(400).json({
          success: false,
          error: 'person_type, first_name, and last_name are required'
        });
      }

      const person = await personService.createPerson(personData);
      
      res.status(201).json({
        success: true,
        message: 'Person created successfully',
        data: person
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // PUT /api/persons/:id - Mettre à jour une personne
  async updatePerson(req, res) {
    try {
      const personData = { ...req.body };
      delete personData.person_id; // Empêcher la modification de l'ID

      const person = await personService.updatePerson(req.params.id, personData);
      
      res.json({
        success: true,
        message: 'Person updated successfully',
        data: person
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // DELETE /api/persons/:id - Supprimer une personne
  async deletePerson(req, res) {
    try {
      const person = await personService.getPersonById(req.params.id);
      if (!person) {
        return res.status(404).json({
          success: false,
          error: 'Person not found'
        });
      }

      // Vérifier si la personne a des relations (Prospective, Student)
      if (person.Prospective) {
        return res.status(400).json({
          success: false,
          error: 'Cannot delete person with associated prospective account'
        });
      }

      if (person.Student) {
        return res.status(400).json({
          success: false,
          error: 'Cannot delete person with associated student record'
        });
      }

      await person.destroy();
      
      res.json({
        success: true,
        message: 'Person deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/persons/search/:term - Rechercher des personnes
  async searchPersons(req, res) {
    try {
      const { term } = req.params;
      const personType = req.query.type;
      
      if (!term || term.length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Search term must be at least 2 characters long'
        });
      }

      const persons = await personService.searchPersons(term, personType);
      
      res.json({
        success: true,
        data: persons,
        count: persons.length,
        searchTerm: term,
        filters: personType ? { type: personType } : undefined
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/persons/:id/full-profile - Récupérer le profil complet d'une personne
  async getPersonFullProfile(req, res) {
    try {
      const person = await personService.getPersonById(req.params.id);
      
      if (!person) {
        return res.status(404).json({
          success: false,
          error: 'Person not found'
        });
      }

      // Structure de réponse unifiée selon le type de personne
      let profile = {
        person: {
          person_id: person.person_id,
          person_type: person.person_type,
          national_id: person.national_id,
          first_name: person.first_name,
          last_name: person.last_name,
          birth_date: person.birth_date,
          birth_place: person.birth_place,
          nationality: person.nationality,
          address: person.address,
          phone: person.phone,
          personal_email: person.personal_email,
          gender: person.gender,
          created_at: person.created_at
        }
      };

      // Ajouter les informations spécifiques selon le type
      if (person.person_type === 'staff' && person.Prospective) {
        profile.prospective = {
          prospective_id: person.Prospective.prospective_id,
          employee_id: person.Prospective.employee_id,
          professional_email: person.Prospective.professional_email,
          prospective_role: person.Prospective.prospective_role,
          prospective_status: person.Prospective.prospective_status,
          hire_date: person.Prospective.hire_date,
          university: person.Prospective.University ? {
            university_id: person.Prospective.University.university_id,
            university_name: person.Prospective.University.university_name
          } : null
        };
      }

      if (person.person_type === 'student' && person.Student) {
        profile.student = {
          student_id: person.Student.student_id,
          student_number: person.Student.student_number,
          student_academic_email: person.Student.student_academic_email,
          student_status: person.Student.student_status,
          admission_date: person.Student.student_admission_date,
          university: person.Student.University ? {
            university_id: person.Student.University.university_id,
            university_name: person.Student.University.university_name
          } : null
        };
      }


      res.json({
        success: true,
        data: profile
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/persons/type/:type - Récupérer les personnes par type
  async getPersonsByType(req, res) {
    try {
      const { type } = req.params;
      const validTypes = ['student', 'staff'];
      
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          error: `Type must be one of: ${validTypes.join(', ')}`
        });
      }

      const persons = await Person.findAll({
        where: { person_type: type },
        include: [
          { 
            model: Prospective, 
            include: ['University'],
            required: type === 'staff'
          },
          { 
            model: Student, 
            include: ['University'],
            required: type === 'student'
          },
        ],
        order: [['last_name', 'ASC']],
        limit: 100
      });

      res.json({
        success: true,
        data: persons,
        count: persons.length,
        type: type
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // PATCH /api/persons/:id/contact - Mettre à jour les informations de contact
  async updatePersonContact(req, res) {
    try {
      const { address, phone, personal_email } = req.body;
      
      const updateData = {};
      if (address !== undefined) updateData.address = address;
      if (phone !== undefined) updateData.phone = phone;
      if (personal_email !== undefined) updateData.personal_email = personal_email;

      if (Object.keys(updateData).length === 0) {
        return res.status(400).json({
          success: false,
          error: 'No contact information provided for update'
        });
      }

      const person = await personService.updatePerson(req.params.id, updateData);
      
      res.json({
        success: true,
        message: 'Contact information updated successfully',
        data: person
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/persons/:id/relationships - Récupérer les relations d'une personne
  async getPersonRelationships(req, res) {
    try {
      const person = await personService.getPersonById(req.params.id);
      
      if (!person) {
        return res.status(404).json({
          success: false,
          error: 'Person not found'
        });
      }

      const relationships = {
        has_prospective: !!person.Prospective,
        has_student: !!person.Student,
        prospective_details: person.Prospective ? {
          prospective_id: person.Prospective.prospective_id,
          role: person.Prospective.prospective_role,
          status: person.Prospective.prospective_status
        } : null,
        student_details: person.Student ? {
          student_id: person.Student.student_id,
          status: person.Student.student_status,
          university: person.Student.University ? person.Student.University.university_name : null
        } : null,
      };

      res.json({
        success: true,
        data: relationships
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // POST /api/persons/check-duplicate - Vérifier les doublons
  async checkDuplicatePerson(req, res) {
    try {
      const { national_id, personal_email, first_name, last_name, birth_date } = req.body;
      
      if (!national_id && !personal_email) {
        return res.status(400).json({
          success: false,
          error: 'national_id or personal_email is required'
        });
      }

      const whereClause = {
        [Op.or]: []
      };

      if (national_id) {
        whereClause[Op.or].push({ national_id: national_id });
      }

      if (personal_email) {
        whereClause[Op.or].push({ personal_email: personal_email });
      }

      // Recherche avancée par nom et date de naissance
      if (first_name && last_name && birth_date) {
        whereClause[Op.or].push({
          first_name: first_name,
          last_name: last_name,
          birth_date: birth_date
        });
      }

      const existingPerson = await Person.findOne({
        where: whereClause,
        include: [
          { model: Prospective },
          { model: Student },
        ]
      });

      res.json({
        success: true,
        data: {
          exists: !!existingPerson,
          person: existingPerson
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // GET /api/persons/stats/overview - Récupérer les statistiques des personnes
  async getPersonStats(req, res) {
    try {
      const totalPersons = await Person.count();
      
      const typeStats = await Person.findAll({
        attributes: [
          'person_type',
          [sequelize.fn('COUNT', sequelize.col('person_id')), 'count']
        ],
        group: ['person_type'],
        raw: true
      });

      const nationalityStats = await Person.findAll({
        attributes: [
          'nationality',
          [sequelize.fn('COUNT', sequelize.col('person_id')), 'count']
        ],
        where: { nationality: { [Op.ne]: null } },
        group: ['nationality'],
        order: [[sequelize.fn('COUNT', sequelize.col('person_id')), 'DESC']],
        limit: 10,
        raw: true
      });

      const stats = {
        total: totalPersons,
        by_type: typeStats.reduce((acc, stat) => {
          acc[stat.person_type] = parseInt(stat.count);
          return acc;
        }, {}),
        by_nationality: nationalityStats.reduce((acc, stat) => {
          acc[stat.nationality] = parseInt(stat.count);
          return acc;
        }, {})
      };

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
}

module.exports = new PersonController();