const analyzeDocument = require('../skills/analyzeDocument');

module.exports = async function plannerAgent(input) {
  const analysis = await analyzeDocument(input);
  return {
    workflow: [
      'comment-resolution',
      'revision',
      'compliance-check',
      'quality-scoring',
      'memory-update',
      'save-revision'
    ],
    analysis
  };
};
