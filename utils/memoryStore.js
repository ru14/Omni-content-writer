const path = require('path');
const config = require('../config');
const { ensureDir, readJson, writeJson } = require('./fsHelpers');

const files = {
  userPreferences: 'userPreferences.json',
  acceptedEdits: 'acceptedEdits.json',
  rejectedEdits: 'rejectedEdits.json',
  terminology: 'terminology.json',
  revisionHistory: 'revisionHistory.json',
  commentHistory: 'commentHistory.json'
};

const now = () => new Date().toISOString();

const getPath = (category) => path.join(config.memoryDir, files[category] || `${category}.json`);

const readCategory = (category) => {
  ensureDir(config.memoryDir);
  return readJson(getPath(category), []);
};

const saveCategory = (category, data) => {
  ensureDir(config.memoryDir);
  writeJson(getPath(category), data);
};

const makeKey = (entry) => `${entry.category || 'general'}::${entry.key || entry.value || ''}`.toLowerCase();

const upsertEntries = (category, entries = [], source = 'system') => {
  const existing = readCategory(category);
  const map = new Map(existing.map((item) => [makeKey(item), item]));

  entries.forEach((entry) => {
    const record = {
      ...entry,
      category: entry.category || category,
      confidence: typeof entry.confidence === 'number' ? entry.confidence : 0.6,
      source,
      updatedAt: now(),
      createdAt: entry.createdAt || now()
    };
    map.set(makeKey(record), { ...map.get(makeKey(record)), ...record });
  });

  const merged = Array.from(map.values());
  saveCategory(category, merged);
  return merged;
};

const filterEntries = (category, predicate = () => true) => readCategory(category).filter(predicate);

module.exports = { readCategory, saveCategory, upsertEntries, filterEntries, files };
