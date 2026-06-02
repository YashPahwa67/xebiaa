const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  jwtSecret: process.env.JWT_SECRET || 'dev-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  uploadDir: path.resolve(process.env.UPLOAD_DIR || './uploads'),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
};

module.exports = { config };
