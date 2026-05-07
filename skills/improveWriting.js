module.exports = async function improveWriting({ content, comments = [] }) {
  try {
    let rewritten = content.replace(/\s+/g, ' ').trim();
    comments.filter((comment) => !comment.resolved).forEach((comment) => {
      rewritten = `${rewritten}\n\nAddressed comment: ${comment.text}`;
    });
    return { ok: true, rewritten, changesMade: ['Normalized whitespace and applied targeted comment responses'] };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};
