const path = require('path');
const config = require('../config');
const { ensureDir, readJson, writeJson } = require('./fsHelpers');

const sanitize = (name = 'document') => name.replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();

const getDocumentDir = (title) => path.join(config.historyDir, sanitize(title));

const listVersions = (title) => {
  const dir = getDocumentDir(title);
  ensureDir(dir);
  const fs = require('fs');
  return fs.readdirSync(dir)
    .filter((file) => /^v\d+\.json$/.test(file))
    .sort((a, b) => Number.parseInt(a.slice(1), 10) - Number.parseInt(b.slice(1), 10));
};

const saveVersion = ({ title, content, metadata = {} }) => {
  const dir = getDocumentDir(title);
  ensureDir(dir);
  const versions = listVersions(title);
  const nextIndex = versions.length + 1;
  const versionId = `v${nextIndex}`;
  const filePath = path.join(dir, `${versionId}.json`);

  const payload = {
    versionId,
    title,
    content,
    metadata,
    timestamp: new Date().toISOString()
  };
  writeJson(filePath, payload);
  return payload;
};

const getVersion = (title, versionId) => readJson(path.join(getDocumentDir(title), `${versionId}.json`), null);

const compareVersions = (title, fromVersion, toVersion) => {
  const a = getVersion(title, fromVersion);
  const b = getVersion(title, toVersion);
  if (!a || !b) {
    return { changed: false, diff: [] };
  }

  const source = a.content.split('\n');
  const target = b.content.split('\n');
  const max = Math.max(source.length, target.length);
  const diff = [];

  for (let i = 0; i < max; i += 1) {
    if (source[i] !== target[i]) {
      diff.push({ line: i + 1, from: source[i] || '', to: target[i] || '' });
    }
  }

  return { changed: diff.length > 0, diff };
};

const rollbackToVersion = (title, versionId) => {
  const version = getVersion(title, versionId);
  if (!version) {
    throw new Error(`Version ${versionId} not found`);
  }
  return saveVersion({
    title,
    content: version.content,
    metadata: { rollbackFrom: versionId, reason: 'manual rollback' }
  });
};

module.exports = { saveVersion, listVersions, getVersion, compareVersions, rollbackToVersion };
