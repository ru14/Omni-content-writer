module.exports = async function resolveComments({ comments = [] }) {
  try {
    const unresolved = comments.filter((item) => !item.resolved);
    return {
      ok: true,
      unresolvedComments: unresolved,
      resolvedComments: comments.filter((item) => item.resolved)
    };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};
