module.exports = async function analyzeDocument({ title, content, state }) {
  try {
    return {
      ok: true,
      title,
      length: content.length,
      paragraphs: content.split(/\n{2,}/).filter(Boolean).length,
      state: state || 'NEW'
    };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};
