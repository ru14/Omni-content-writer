const path = require('path');

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

module.exports = {
  port: toInt(process.env.PORT, 8080),
  nodeEnv: process.env.NODE_ENV || 'development',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-1.5-pro',
  appsScriptSharedSecret: process.env.APPS_SCRIPT_SHARED_SECRET || '',
  memoryDir: path.resolve(process.env.MEMORY_DIR || './memory'),
  historyDir: path.resolve(process.env.HISTORY_DIR || './history'),
  revisionsDir: path.resolve(process.env.REVISIONS_DIR || './revisions'),
  logsDir: path.resolve(process.env.LOGS_DIR || './logs'),
  maxRetryAttempts: toInt(process.env.MAX_RETRY_ATTEMPTS, 3)
};
