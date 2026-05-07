const fs = require('fs');
const path = require('path');
const config = require('../config');

const SAFE_ROOTS = [
  config.memoryDir,
  config.historyDir,
  config.revisionsDir,
  config.logsDir
].map((item) => path.resolve(item));

const assertSafePath = (targetPath) => {
  const resolved = path.resolve(targetPath);
  const isSafe = SAFE_ROOTS.some((root) => resolved === root || resolved.startsWith(`${root}${path.sep}`));
  if (!isSafe) {
    throw new Error(`Unsafe path access blocked: ${resolved}`);
  }
  return resolved;
};

const ensureDir = (dir) => {
  const safeDir = assertSafePath(dir);
  if (!fs.existsSync(safeDir)) {
    fs.mkdirSync(safeDir, { recursive: true });
  }
};

const readJson = (filePath, fallback) => {
  try {
    const safePath = assertSafePath(filePath);
    if (!fs.existsSync(safePath)) {
      return fallback;
    }
    const raw = fs.readFileSync(safePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

const writeJson = (filePath, value) => {
  const safePath = assertSafePath(filePath);
  fs.writeFileSync(safePath, JSON.stringify(value, null, 2), 'utf8');
};

module.exports = { ensureDir, readJson, writeJson, assertSafePath };
