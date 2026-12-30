const dotenv = require('dotenv');

dotenv.config();

const parseAllowedOrigins = (raw) => {
  const defaults = [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
  ];
  if (!raw) return defaults;
  const custom = raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  return Array.from(new Set([...defaults, ...custom]));
};

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studyflow',
  jwtSecret: process.env.JWT_SECRET || 'dev_only_fallback_secret_change_in_prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  allowedOrigins: parseAllowedOrigins(process.env.CLIENT_URL),
};

if (env.isProduction && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16)) {
  throw new Error('JWT_SECRET must be set to a strong value (16+ chars) in production.');
}

if (env.isProduction && !process.env.MONGO_URI) {
  throw new Error('MONGO_URI must be configured in production.');
}

module.exports = env;
