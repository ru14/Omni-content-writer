const updateMemory = require('../skills/updateMemory');

module.exports = async function memoryAgent(input) {
  return updateMemory(input);
};
