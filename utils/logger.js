const fs = require('fs');
const path = require('path');
const config = require('../config');

const ensureLogDir = () => {
  if (!fs.existsSync(config.logsDir)) {
    fs.mkdirSync(config.logsDir, { recursive: true });
  }
};

const write = (level, message, context = {}) => {
  ensureLogDir();
  const line = JSON.stringify({ timestamp: new Date().toISOString(), level, message, context });
  fs.appendFileSync(path.join(config.logsDir, 'app.log'), `${line}\n`, 'utf8');
  if (level === 'error') {
    console.error(line);
    return;
  }
  console.log(line);
};

module.exports = {
  info: (message, context) => write('info', message, context),
  warn: (message, context) => write('warn', message, context),
  error: (message, context) => write('error', message, context)
};
