require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, dbConfig } = require('./config/db');

// Import Middlewares
const authMiddleware = require('./middleware/authMiddleware');
const { validateRegister, validateLogin, validateTask } = require('./middleware/validation');

// Import Controllers
const authController = require('./controllers/authController');
const taskController = require('./controllers/taskController');

const app = express();
const PORT = process.env.PORT || 5000;

// Setup Middlewares
app.use(cors({
  origin: '*', // For development, allow all origins. Can be restricted to client port (e.g. 5173) in prod.
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Resilient DB Fallback Header Injector
app.use((req, res, next) => {
  if (dbConfig.isFallback) {
    res.setHeader('x-database-fallback', 'true');
  }
  next();
});

// Auth Routes
app.post('/api/auth/register', validateRegister, authController.register);
app.post('/api/auth/login', validateLogin, authController.login);
app.get('/api/auth/profile', authMiddleware, authController.getProfile);
app.put('/api/auth/profile', authMiddleware, authController.updateProfile);

// Task Routes
app.get('/api/tasks', authMiddleware, taskController.getTasks);
app.post('/api/tasks', authMiddleware, validateTask, taskController.createTask);
app.put('/api/tasks/:id', authMiddleware, validateTask, taskController.updateTask);
app.delete('/api/tasks/:id', authMiddleware, taskController.deleteTask);

// Healthcheck Route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    database: dbConfig.isFallback ? 'Local JSON Fallback' : 'MongoDB Atlas',
    timestamp: new Date().toISOString()
  });
});

// Start Server & Connect DB
const startServer = async () => {
  console.log('🔄 Initializing database connection...');
  await connectDB();
  
  app.listen(PORT, () => {
    console.log(`🚀 TaskFlow Backend is running on port ${PORT}`);
    console.log(`📡 Healthcheck API: http://localhost:${PORT}/api/health`);
    if (dbConfig.isFallback) {
      console.warn('⚠️ WARNING: Server is using local JSON fallback database at backend/data/db_fallback.json');
    }
  });
};

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
