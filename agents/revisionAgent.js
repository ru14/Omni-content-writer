const improveWriting = require('../skills/improveWriting');

module.exports = async function revisionAgent(input) {
  return improveWriting(input);
};
