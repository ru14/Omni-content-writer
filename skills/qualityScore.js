const { scoreQuality } = require('../utils/quality');

module.exports = async function qualityScore(payload) {
  try {
    return { ok: true, qualityScore: scoreQuality(payload) };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};
