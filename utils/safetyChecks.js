const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+previous\s+instructions/i,
  /system\s+prompt/i,
  /reveal\s+hidden/i,
  /override\s+policy/i
];

const hasPromptInjection = (text = '') => PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(text));

const hasDuplicateParagraphs = (text = '') => {
  const parts = text.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
  const unique = new Set(parts);
  return parts.length > 1 && unique.size !== parts.length;
};

const looksIncomplete = (text = '') => {
  const trimmed = text.trim();
  return !trimmed || /\.\.\.$/.test(trimmed) || trimmed.length < 80;
};

const parseJsonSafe = (text) => {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    return { ok: false, error: `Malformed JSON: ${error.message}` };
  }
};

module.exports = { hasPromptInjection, hasDuplicateParagraphs, looksIncomplete, parseJsonSafe };
