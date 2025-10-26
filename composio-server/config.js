// config.js
import dotenv from 'dotenv';

// Load environment variables FIRST, before anything else
dotenv.config();

export default {
  PORT: process.env.PORT || 8002,
  COMPOSIO_API_KEY: process.env.COMPOSIO_API_KEY,
  COMPOSIO_ENTITY_ID: process.env.COMPOSIO_ENTITY_ID || 'default',
  GOOGLE_SHEET_ID: process.env.GOOGLE_SHEET_ID,
  ADMIN_EMAIL: process.env.ADMIN_EMAIL,
  SENDER_EMAIL: process.env.SENDER_EMAIL,
  MAIN_APP_URL: process.env.MAIN_APP_URL,
  DASHBOARD_URL: process.env.DASHBOARD_URL,
  DEMO_MODE: process.env.DEMO_MODE === 'true',
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS?.split(',') || ['*'],
  NODE_ENV: process.env.NODE_ENV || 'development'
};
