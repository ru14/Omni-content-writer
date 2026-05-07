const resolveComments = require('../skills/resolveComments');

module.exports = async function commentAgent(input) {
  return resolveComments(input);
};
