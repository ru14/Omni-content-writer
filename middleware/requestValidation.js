const { hasPromptInjection, hasDuplicateParagraphs, looksIncomplete } = require('../utils/safetyChecks');

const validateRevisionPayload = (req, res, next) => {
  const { title, content } = req.body || {};

  if (!title || !content) {
    return res.status(400).json({ error: 'title and content are required' });
  }

  if (hasPromptInjection(content)) {
    return res.status(400).json({ error: 'prompt injection detected' });
  }

  if (hasDuplicateParagraphs(content)) {
    return res.status(400).json({ error: 'duplicate paragraphs detected in source document' });
  }

  if (looksIncomplete(content)) {
    return res.status(400).json({ error: 'document appears incomplete' });
  }

  return next();
};

module.exports = { validateRevisionPayload };
