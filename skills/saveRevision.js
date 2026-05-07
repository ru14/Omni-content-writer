const { saveVersion } = require('../utils/revisionStore');

module.exports = async function saveRevision({ title, content, metadata }) {
  try {
    const saved = saveVersion({ title, content, metadata });
    return { ok: true, saved };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};
