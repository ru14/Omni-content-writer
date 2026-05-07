const { upsertEntries } = require('../utils/memoryStore');

module.exports = async function updateMemory({ memoryCandidates = [], source = 'revision' }) {
  try {
    if (!Array.isArray(memoryCandidates) || memoryCandidates.length === 0) {
      return { ok: true, updated: 0 };
    }

    const grouped = memoryCandidates.reduce((acc, item) => {
      const category = item.category || 'userPreferences';
      acc[category] = acc[category] || [];
      acc[category].push(item);
      return acc;
    }, {});

    Object.entries(grouped).forEach(([category, entries]) => {
      upsertEntries(category, entries, source);
    });

    return { ok: true, updated: memoryCandidates.length };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};
