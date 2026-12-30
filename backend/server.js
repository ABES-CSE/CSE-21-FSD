const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const env = require('./config/env');
const { connectDB, registerDBEvents } = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const studySessionRoutes = require('./routes/studySessionRoutes');
const subjectRoutes = require('./routes/subjectRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

// Trust proxy when running behind Render / Vercel reverse proxies
app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// CORS configuration supporting localhost and configured production frontend origins
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (curl, Postman, health checks)
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (env.allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      // Allow Vercel preview deployments when CLIENT_URL contains a vercel.app domain
      if (
        normalized.endsWith('.vercel.app') &&
        env.allowedOrigins.some((o) => o.endsWith('.vercel.app'))
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Logging & body parsing
app.use(morgan(env.isProduction ? 'combined' : 'dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiter for auth endpoints to deter brute-force attempts
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication requests. Please try again after 15 minutes.',
  },
});

// Root & Health Check endpoints
app.get('/', (_req, res) => {
  res.json({
    success: true,
    name: 'StudyFlow API',
    version: '1.0.0',
    message: 'Student Productivity & Study Planner REST API is running.',
  });
});

app.get('/api/health', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    status: dbReady ? 'healthy' : 'degraded',
    database: dbReady ? 'connected' : 'disconnected',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/sessions', studySessionRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 & Error Handlers
app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  registerDBEvents();
  try {
    await connectDB();
    const server = app.listen(env.port, () => {
      console.log(`[API] StudyFlow backend listening on port ${env.port} (${env.nodeEnv})`);
    });

    const shutdown = (signal) => {
      console.log(`\n[API] Received ${signal}. Closing server gracefully...`);
      server.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[API] Failed to start server:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
