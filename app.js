const express = require('express');
const cors = require('cors');
const session = require('express-session');
const { sequelize } = require('./models');

const app = express();

// 🧠 CORS (pour Angular)
app.use(cors({
  origin: 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true // important pour les cookies de session
}));

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 🗝️ Gestion de session
app.use(session({
  secret: 'super_secret_key', // change-la en prod !
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // true si HTTPS
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 2 // 2 heures
  }
}));

// 🚪 Routes
app.use('/api/universities', require('./routes/universityRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/prospectives', require('./routes/prospectiveRoutes'));
app.use('/api/programs', require('./routes/programRoutes'));
app.use('/api/specializations', require('./routes/specializationRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/grades', require('./routes/gradeRoutes'));
app.use('/api/competitions', require('./routes/competitionRoutes'));
app.use('/api/applications', require('./routes/applicationRoutes'));
app.use('/api/news', require('./routes/newsRoutes'));
app.use('/api/establishments', require('./routes/establishmentRoutes'));
app.use('/api/staff', require('./routes/staffRoutes'));
app.use('/api/teachers', require('./routes/teacherRoutes'));
app.use('/api/course-teachers', require('./routes/courseTeacherRoutes'));
app.use('/api/teacher-universities', require('./routes/teacherUniversityRoutes'));

// ✅ Exemple : route pour récupérer l’utilisateur connecté
app.get('/api/me', (req, res) => {
  if (!req.session.prospectiveId) {
    return res.status(401).json({ message: 'Utilisateur non connecté' });
  }

  res.json({
    id: req.session.prospectiveId,
    email: req.session.prospectiveEmail,
    role: req.session.prospectiveRole,
    university: req.session.prospectiveUniversity
  });
});

// ❤️ Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 🛠️ Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 🚀 Démarrage serveur
const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    await sequelize.sync({ alter: true });
    console.log('Database synchronized.');

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;
