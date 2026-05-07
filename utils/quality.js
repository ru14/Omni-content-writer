const tokenize = (input = '') => input.toLowerCase().split(/\W+/).filter(Boolean);

const scoreQuality = ({ original, rewritten, unresolvedComments = 0, resolvedComments = 0 }) => {
  const originalTokens = tokenize(original);
  const rewrittenTokens = tokenize(rewritten);
  const overlap = originalTokens.filter((token) => rewrittenTokens.includes(token)).length;
  const overlapRatio = originalTokens.length ? overlap / originalTokens.length : 0;

  const grammar = Math.max(40, Math.min(100, 70 + Math.round(rewritten.length / 40)));
  const clarity = Math.max(40, Math.min(100, 60 + Math.round((rewritten.length - original.length) / 25)));
  const consistency = Math.round(50 + (overlapRatio * 50));
  const toneAlignment = Math.round(50 + (overlapRatio * 45));
  const commentResolutionQuality = unresolvedComments + resolvedComments === 0
    ? 100
    : Math.round((resolvedComments / (resolvedComments + unresolvedComments)) * 100);
  const hallucinationRisk = Math.max(0, Math.min(100, 100 - consistency));

  return {
    grammar,
    clarity,
    consistency,
    toneAlignment,
    commentResolutionQuality,
    hallucinationRisk,
    overall: Math.round((grammar + clarity + consistency + toneAlignment + commentResolutionQuality + (100 - hallucinationRisk)) / 6)
  };
};

module.exports = { scoreQuality };
