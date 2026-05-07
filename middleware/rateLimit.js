const buckets = new Map();

const createRateLimiter = ({ windowMs = 60000, max = 60 } = {}) => (req, res, next) => {
  const key = `${req.ip || 'unknown'}:${req.path}`;
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return next();
  }

  if (bucket.count >= max) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  bucket.count += 1;
  return next();
};

module.exports = { createRateLimiter };
