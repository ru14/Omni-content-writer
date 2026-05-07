const { hasDuplicateParagraphs, hasPromptInjection } = require('../utils/safetyChecks');

module.exports = async function complianceAgent({ original, rewritten }) {
  const violations = [];
  if (hasPromptInjection(rewritten)) violations.push('prompt-injection-signals');
  if (hasDuplicateParagraphs(rewritten)) violations.push('duplicate-paragraphs');

  return {
    compliant: violations.length === 0,
    violations,
    preservedAuthorVoice: rewritten.length >= Math.round(original.length * 0.7)
  };
};
