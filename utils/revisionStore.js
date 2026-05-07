const path = require('path');
const crypto = require('crypto');
const config = require('../config');
const { ensureDir, readJson, writeJson, assertSafePath } = require('./fsHelpers');

const sanitize = (name = 'document') => name.replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
const safeTitleId = (title = 'document') => {
  const hash = crypto.createHash('sha256').update(title).digest('hex').slice(0, 16);
  return `${sanitize(title).slice(0, 32) || 'document'}-${hash}`;
};
const assertVersionId = (versionId) => {
  if (!/^v\d+$/.test(versionId)) {
    throw new Error('Invalid versionId');
  }
};

const getDocumentDir = (title) => {
  const dir = path.join(config.historyDir, safeTitleId(title));
  assertSafePath(dir);
  return dir;
};

const listVersions = (title) => {
  const dir = getDocumentDir(title);
  ensureDir(dir);
  const fs = require('fs');
  return fs.readdirSync(dir)
    .filter((file) => /^v\d+\.json$/.test(file))
    .sort((fileA, fileB) => Number.parseInt(fileA.slice(1), 10) - Number.parseInt(fileB.slice(1), 10));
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

const getVersion = (title, versionId) => {
  assertVersionId(versionId);
  return readJson(path.join(getDocumentDir(title), `${versionId}.json`), null);
};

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
