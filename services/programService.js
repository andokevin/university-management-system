const { Program, University, Specialization, StudentRegistration, Student, Person, Course, TeachingUnit, Semester, Sequelize } = require('../models');
const { Op } = Sequelize;

class ProgramService {
  async getAllPrograms(filters = {}) {
    const whereClause = {};
    
    // Filtres optionnels
    if (filters.program_university_id) whereClause.program_university_id = filters.program_university_id;
    if (filters.program_level) whereClause.program_level = filters.program_level;
    if (filters.program_field) whereClause.program_field = { [Op.like]: `%${filters.program_field}%` };

    return await Program.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_id', 'university_name', 'university_city']
        },
        {
          model: Specialization,
          attributes: ['specialization_id', 'specialization_name'],
          required: false
        }
      ],
      order: [
        ['program_level', 'ASC'],
        ['program_name', 'ASC']
      ]
    });
  }

  async getProgramById(programId) {
    return await Program.findByPk(programId, {
      include: [
        { 
          model: University,
          attributes: { exclude: ['created_at'] }
        },
        {
          model: Specialization,
          include: [
            {
              model: Semester,
              include: [
                {
                  model: TeachingUnit,
                  include: [
                    {
                      model: Course,
                      attributes: ['course_id', 'course_code', 'course_name', 'course_credits']
                    }
                  ]
                }
              ],
              order: [['semester_number', 'ASC']]
            }
          ],
          order: [['specialization_name', 'ASC']]
        }
      ]
    });
  }

  async createProgram(programData) {
    // Vérifier que l'université existe
    const university = await University.findByPk(programData.program_university_id);
    if (!university) {
      throw new Error('University not found');
    }

    // Vérifier les doublons de code de programme dans la même université
    const existingProgram = await Program.findOne({
      where: {
        program_university_id: programData.program_university_id,
        program_code: programData.program_code
      }
    });

    if (existingProgram) {
      throw new Error('Program code already exists in this university');
    }

    return await Program.create(programData);
  }

  async updateProgram(programId, programData) {
    const program = await Program.findByPk(programId);
    if (!program) {
      throw new Error('Program not found');
    }

    // Vérifier les doublons de code (sauf pour le programme actuel)
    if (programData.program_code) {
      const existingProgram = await Program.findOne({
        where: {
          program_university_id: program.program_university_id,
          program_code: programData.program_code,
          program_id: { [Op.ne]: programId }
        }
      });

      if (existingProgram) {
        throw new Error('Program code already exists in this university');
      }
    }

    // Vérifier que l'université existe si elle est modifiée
    if (programData.program_university_id) {
      const university = await University.findByPk(programData.program_university_id);
      if (!university) {
        throw new Error('University not found');
      }
    }

    return await program.update(programData);
  }

  async deleteProgram(programId) {
    const program = await Program.findByPk(programId);
    if (!program) {
      throw new Error('Program not found');
    }

    // Vérifier les dépendances (spécialisations)
    const specializationCount = await Specialization.count({ where: { program_id: programId } });
    if (specializationCount > 0) {
      throw new Error('Cannot delete program with associated specializations');
    }

    return await program.destroy();
  }

  async getProgramsByUniversity(universityId, filters = {}) {
    const whereClause = { program_university_id: universityId };
    
    if (filters.program_level) whereClause.program_level = filters.program_level;
    if (filters.program_field) whereClause.program_field = { [Op.like]: `%${filters.program_field}%` };

    return await Program.findAll({
      where: whereClause,
      include: [
        {
          model: Specialization,
          attributes: ['specialization_id', 'specialization_name'],
          required: false
        }
      ],
      order: [
        ['program_level', 'ASC'],
        ['program_name', 'ASC']
      ]
    });
  }

  async getProgramsByLevel(level, universityId = null) {
    const whereClause = { program_level: level };
    
    if (universityId) {
      whereClause.program_university_id = universityId;
    }

    return await Program.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        },
        {
          model: Specialization,
          attributes: ['specialization_id', 'specialization_name'],
          required: false
        }
      ],
      order: [['program_name', 'ASC']]
    });
  }

  async getProgramWithStudents(programId) {
    const program = await Program.findByPk(programId, {
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        },
        {
          model: Specialization,
          include: [
            {
              model: StudentRegistration,
              include: [
                {
                  model: Student,
                  include: [{
                    model: Person,
                    attributes: ['first_name', 'last_name', 'personal_email']
                  }]
                }
              ]
            }
          ]
        }
      ]
    });

    if (!program) {
      throw new Error('Program not found');
    }

    // Compter les étudiants par spécialisation et niveau
    const studentStats = {
      total: 0,
      by_specialization: {},
      by_level: {
        'L1': 0, 'L2': 0, 'L3': 0,
        'M1': 0, 'M2': 0,
        'D1': 0, 'D2': 0, 'D3': 0
      }
    };

    program.Specializations.forEach(specialization => {
      const specializationStudents = new Set();
      const levelCount = {
        'L1': 0, 'L2': 0, 'L3': 0,
        'M1': 0, 'M2': 0,
        'D1': 0, 'D2': 0, 'D3': 0
      };

      specialization.StudentRegistrations.forEach(registration => {
        const studentId = registration.student_id;
        specializationStudents.add(studentId);
        
        if (levelCount[registration.level]) {
          levelCount[registration.level]++;
        }
      });

      studentStats.by_specialization[specialization.specialization_name] = {
        total: specializationStudents.size,
        by_level: levelCount
      };

      studentStats.total += specializationStudents.size;

      // Aggréger les niveaux
      Object.keys(levelCount).forEach(level => {
        studentStats.by_level[level] += levelCount[level];
      });
    });

    return {
      program: {
        program_id: program.program_id,
        program_name: program.program_name,
        program_level: program.program_level,
        university: program.University
      },
      student_stats: studentStats,
      specializations: program.Specializations.map(spec => ({
        specialization_id: spec.specialization_id,
        specialization_name: spec.specialization_name,
        student_count: studentStats.by_specialization[spec.specialization_name]?.total || 0
      }))
    };
  }

  async getProgramStats(programId) {
    const program = await Program.findByPk(programId, {
      include: [
        {
          model: Specialization,
          include: [
            {
              model: StudentRegistration,
              attributes: ['registration_id', 'level', 'academic_year']
            },
            {
              model: Semester,
              include: [
                {
                  model: TeachingUnit,
                  include: [
                    {
                      model: Course,
                      attributes: ['course_id', 'course_credits']
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    });

    if (!program) {
      throw new Error('Program not found');
    }

    // Calculer les statistiques
    const totalSpecializations = program.Specializations.length;
    
    let totalStudents = 0;
    let totalCredits = 0;
    let totalCourses = 0;

    const levelDistribution = {
      'L1': 0, 'L2': 0, 'L3': 0,
      'M1': 0, 'M2': 0,
      'D1': 0, 'D2': 0, 'D3': 0
    };

    program.Specializations.forEach(specialization => {
      // Compter les étudiants
      const studentSet = new Set();
      specialization.StudentRegistrations.forEach(registration => {
        studentSet.add(registration.student_id);
        if (levelDistribution[registration.level]) {
          levelDistribution[registration.level]++;
        }
      });
      totalStudents += studentSet.size;

      // Compter les crédits et cours
      specialization.Semesters.forEach(semester => {
        semester.TeachingUnits.forEach(unit => {
          totalCredits += unit.unit_credits || 0;
          totalCourses += unit.Courses.length;
        });
      });
    });

    // Statistiques par année académique
    const currentYear = new Date().getFullYear();
    const academicYear = `${currentYear}-${currentYear + 1}`;
    
    const currentYearStudents = await StudentRegistration.count({
      include: [
        {
          model: Specialization,
          where: { program_id: programId }
        }
      ],
      where: { academic_year: academicYear },
      distinct: true,
      col: 'student_id'
    });

    return {
      program_id: programId,
      program_name: program.program_name,
      program_level: program.program_level,
      overview: {
        total_specializations: totalSpecializations,
        total_students: totalStudents,
        current_year_students: currentYearStudents,
        total_credits: totalCredits,
        total_courses: totalCourses
      },
      level_distribution: levelDistribution,
      specializations: program.Specializations.map(spec => ({
        specialization_id: spec.specialization_id,
        specialization_name: spec.specialization_name,
        student_count: spec.StudentRegistrations.length
      }))
    };
  }

  async searchPrograms(searchTerm, filters = {}) {
    if (!searchTerm || searchTerm.length < 2) {
      throw new Error('Search term must be at least 2 characters long');
    }

    const whereClause = {
      [Op.or]: [
        { program_code: { [Op.like]: `%${searchTerm}%` } },
        { program_name: { [Op.like]: `%${searchTerm}%` } },
        { program_field: { [Op.like]: `%${searchTerm}%` } },
        { program_description: { [Op.like]: `%${searchTerm}%` } }
      ]
    };

    // Appliquer les filtres supplémentaires
    if (filters.program_university_id) whereClause.program_university_id = filters.program_university_id;
    if (filters.program_level) whereClause.program_level = filters.program_level;

    return await Program.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        },
        {
          model: Specialization,
          attributes: ['specialization_id', 'specialization_name'],
          required: false
        }
      ],
      limit: 50,
      order: [['program_name', 'ASC']]
    });
  }

  async getProgramsSummary(universityId = null) {
    const whereClause = {};
    if (universityId) {
      whereClause.program_university_id = universityId;
    }

    const totalPrograms = await Program.count({ where: whereClause });
    
    const levelStats = await Program.findAll({
      attributes: [
        'program_level',
        [Sequelize.fn('COUNT', Sequelize.col('program_id')), 'count']
      ],
      where: whereClause,
      group: ['program_level'],
      raw: true
    });

    const fieldStats = await Program.findAll({
      attributes: [
        'program_field',
        [Sequelize.fn('COUNT', Sequelize.col('program_id')), 'count']
      ],
      where: { ...whereClause, program_field: { [Op.ne]: null } },
      group: ['program_field'],
      order: [[Sequelize.fn('COUNT', Sequelize.col('program_id')), 'DESC']],
      limit: 10,
      raw: true
    });

    // Programmes avec le plus d'étudiants
    const popularPrograms = await Program.findAll({
      attributes: [
        'program_id',
        'program_name',
        'program_level',
        [Sequelize.fn('COUNT', Sequelize.col('Specializations.StudentRegistrations.registration_id')), 'student_count']
      ],
      where: whereClause,
      include: [
        {
          model: Specialization,
          attributes: [],
          include: [
            {
              model: StudentRegistration,
              attributes: []
            }
          ]
        }
      ],
      group: ['program_id'],
      order: [[Sequelize.fn('COUNT', Sequelize.col('Specializations.StudentRegistrations.registration_id')), 'DESC']],
      limit: 5,
      subQuery: false
    });

    return {
      total: totalPrograms,
      by_level: levelStats.reduce((acc, stat) => {
        acc[stat.program_level] = parseInt(stat.count);
        return acc;
      }, {}),
      by_field: fieldStats.reduce((acc, stat) => {
        acc[stat.program_field] = parseInt(stat.count);
        return acc;
      }, {}),
      popular_programs: popularPrograms.map(program => ({
        program_id: program.program_id,
        program_name: program.program_name,
        program_level: program.program_level,
        student_count: parseInt(program.get('student_count'))
      }))
    };
  }
  async duplicateProgram(programId, targetUniversityId = null) {
    // Récupérer le programme original avec toutes les relations
    const originalProgram = await Program.findByPk(programId, {
      include: [
        {
          model: Specialization,
          include: [
            {
              model: Semester,
              include: [
                {
                  model: TeachingUnit,
                  include: ['Course']
                }
              ]
            }
          ]
        }
      ]
    });

    if (!originalProgram) {
      throw new Error('Program not found');
    }

    // Réassigner le paramètre si null
    targetUniversityId = targetUniversityId || originalProgram.program_university_id;

    // Vérifier que l'université cible existe
    const targetUniversity = await University.findByPk(targetUniversityId);
    if (!targetUniversity) {
      throw new Error('Target university not found');
    }

    const transaction = await sequelize.transaction();

    try {
      // Créer le nouveau programme
      const newProgram = await Program.create({
        program_university_id: targetUniversityId,
        program_code: `${originalProgram.program_code}-COPY`,
        program_name: `${originalProgram.program_name} (Copie)`,
        program_level: originalProgram.program_level,
        program_field: originalProgram.program_field,
        program_description: originalProgram.program_description
      }, { transaction });

      // Dupliquer les spécialisations
      for (const specialization of originalProgram.Specializations) {
        const newSpecialization = await Specialization.create({
          program_id: newProgram.program_id,
          specialization_code: `${specialization.specialization_code}-COPY`,
          specialization_name: `${specialization.specialization_name} (Copie)`,
          duration_years: specialization.duration_years,
          total_credits: specialization.total_credits,
          description: specialization.description
        }, { transaction });

        // Dupliquer les semestres
        for (const semester of specialization.Semesters) {
          const newSemester = await Semester.create({
            specialization_id: newSpecialization.specialization_id,
            semester_number: semester.semester_number,
            semester_name: semester.semester_name,
            semester_credits: semester.semester_credits,
            academic_year: semester.academic_year
          }, { transaction });

          // Dupliquer les unités d'enseignement
          for (const unit of semester.TeachingUnits) {
            const newUnit = await TeachingUnit.create({
              semester_id: newSemester.semester_id,
              unit_code: unit.unit_code,
              unit_name: unit.unit_name,
              unit_credits: unit.unit_credits,
              unit_type: unit.unit_type
            }, { transaction });

            // Dupliquer les cours
            for (const course of unit.Courses) {
              await Course.create({
                unit_id: newUnit.unit_id,
                teacher_id: course.teacher_id, // Garder le même enseignant
                course_code: course.course_code,
                course_name: course.course_name,
                course_total_hours: course.course_total_hours,
                course_lecture_hours: course.course_lecture_hours,
                course_tutorial_hours: course.course_tutorial_hours,
                course_practical_hours: course.course_practical_hours,
                course_coefficient: course.course_coefficient,
                course_credits: course.course_credits
              }, { transaction });
            }
          }
        }
      }

      await transaction.commit();
      return await this.getProgramById(newProgram.program_id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }


  async getProgramsByField(field, universityId = null) {
    const whereClause = { 
      program_field: { [Op.like]: `%${field}%` }
    };
    
    if (universityId) {
      whereClause.program_university_id = universityId;
    }

    return await Program.findAll({
      where: whereClause,
      include: [
        { 
          model: University,
          attributes: ['university_name', 'university_city']
        },
        {
          model: Specialization,
          attributes: ['specialization_id', 'specialization_name'],
          required: false
        }
      ],
      order: [
        ['program_level', 'ASC'],
        ['program_name', 'ASC']
      ]
    });
  }

  async validateProgramStructure(programId) {
    const program = await this.getProgramById(programId);
    if (!program) {
      throw new Error('Program not found');
    }

    const validationResults = {
      program_id: programId,
      program_name: program.program_name,
      issues: [],
      warnings: [],
      total_credits: 0,
      total_semesters: 0,
      total_courses: 0
    };

    program.Specializations.forEach(specialization => {
      let specializationCredits = 0;
      let specializationCourses = 0;

      specialization.Semesters.forEach(semester => {
        validationResults.total_semesters++;
        
        let semesterCredits = 0;
        semester.TeachingUnits.forEach(unit => {
          semesterCredits += unit.unit_credits || 0;
          
          unit.Courses.forEach(course => {
            specializationCourses++;
            validationResults.total_courses++;
          });
        });

        specializationCredits += semesterCredits;

        // Vérifier la cohérence des crédits par semestre
        if (semesterCredits !== (semester.semester_credits || 0)) {
          validationResults.warnings.push(
            `Semestre ${semester.semester_number}: Crédits calculés (${semesterCredits}) différent des crédits déclarés (${semester.semester_credits})`
          );
        }
      });

      validationResults.total_credits += specializationCredits;

      // Vérifier la cohérence des crédits totaux
      if (specializationCredits !== (specialization.total_credits || 0)) {
        validationResults.issues.push(
          `Spécialisation ${specialization.specialization_name}: Crédits totaux calculés (${specializationCredits}) différent des crédits déclarés (${specialization.total_credits})`
        );
      }
    });

    validationResults.is_valid = validationResults.issues.length === 0;

    return validationResults;
  }
}

module.exports = new ProgramService();