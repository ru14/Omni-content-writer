const qualityScore = require('../skills/qualityScore');

module.exports = async function qualityAgent(input) {
  const result = await qualityScore(input);
  return result.qualityScore;
};
