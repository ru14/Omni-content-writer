const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const withRetry = async (operation, { attempts = 3, baseDelayMs = 250 } = {}) => {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation(attempt);
    } catch (error) {
      lastError = error;
      if (attempt === attempts) {
        break;
      }
      const backoffMs = baseDelayMs * (2 ** (attempt - 1));
      await wait(backoffMs);
    }
  }
  throw lastError;
};

module.exports = { withRetry };
