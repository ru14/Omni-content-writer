module.exports = async function createGoogleDoc({ title, content }) {
  try {
    return {
      ok: true,
      title,
      content,
      instruction: 'Apps Script should create the Google Doc using this payload.'
    };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};
