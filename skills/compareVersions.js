const { compareVersions } = require('../utils/revisionStore');

module.exports = async function compareVersionSkill({ title, fromVersion, toVersion }) {
  try {
    return { ok: true, ...compareVersions(title, fromVersion, toVersion) };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};
