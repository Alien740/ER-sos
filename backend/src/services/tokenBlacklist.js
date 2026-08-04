// Token blacklist with optional Redis backing. Exposes async add/has methods.
const REDIS_URL = process.env.REDIS_URL || process.env.REDIS_HOST;

if (REDIS_URL) {
  // Use node-redis when REDIS_URL is provided
  const { createClient } = require('redis');
  const client = createClient({ url: process.env.REDIS_URL || undefined, socket: { host: process.env.REDIS_HOST, port: process.env.REDIS_PORT } });

  client.on('error', (err) => {
    console.error('Redis client error for tokenBlacklist:', err);
  });

  // connect asynchronously but don't block export
  (async () => {
    try {
      if (!client.isOpen) await client.connect();
    } catch (e) {
      console.error('Failed to connect Redis for tokenBlacklist:', e);
    }
  })();

  module.exports = {
    // Add token with TTL (if provided) in seconds
    async add(token, ttlSeconds) {
      if (!token) return;
      try {
        if (ttlSeconds) {
          await client.setEx(`bl:${token}`, ttlSeconds, '1');
        } else {
          await client.set(`bl:${token}`, '1');
        }
      } catch (e) {
        console.error('Redis add token error:', e);
      }
    },
    async has(token) {
      if (!token) return false;
      try {
        const v = await client.get(`bl:${token}`);
        return !!v;
      } catch (e) {
        console.error('Redis has token error:', e);
        return false;
      }
    }
  };

} else {
  // Fallback in-memory blacklist
  const blacklisted = new Set();

  module.exports = {
    async add(token) {
      if (!token) return;
      blacklisted.add(token);
    },
    async has(token) {
      return blacklisted.has(token);
    }
  };
}
