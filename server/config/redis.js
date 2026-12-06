const Redis = require('ioredis');

let redisClient = null;
const useInMemory = process.env.USE_IN_MEMORY_REDIS === 'true';

// In-memory store for fallback mode when Redis is not running locally
const memoryStore = new Map();

const redisService = {
  connect: () => {
    if (useInMemory) {
      console.log('⚡ Using In-Memory Redis Fallback (No external Redis server required)');
      return;
    }
    try {
      redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
      redisClient.on('connect', () => console.log('✅ Redis Connected successfully'));
      redisClient.on('error', (err) => console.error('❌ Redis Error:', err));
    } catch (err) {
      console.warn('⚠️ Redis initialization failed, falling back to in-memory store.');
    }
  },

  setHighestBid: async (listingId, amount) => {
    if (useInMemory || !redisClient) {
      memoryStore.set(`bid:${listingId}`, amount);
      return 'OK';
    }
    return await redisClient.set(`bid:${listingId}`, amount);
  },

  getHighestBid: async (listingId) => {
    if (useInMemory || !redisClient) {
      return memoryStore.get(`bid:${listingId}`) || null;
    }
    return await redisClient.get(`bid:${listingId}`);
  },

  acquireLock: async (key, ttlSeconds = 5) => {
    if (useInMemory || !redisClient) {
      if (memoryStore.has(`lock:${key}`)) return false;
      memoryStore.set(`lock:${key}`, true);
      setTimeout(() => memoryStore.delete(`lock:${key}`), ttlSeconds * 1000);
      return true;
    }
    const res = await redisClient.set(`lock:${key}`, 'locked', 'EX', ttlSeconds, 'NX');
    return res === 'OK';
  },

  releaseLock: async (key) => {
    if (useInMemory || !redisClient) {
      memoryStore.delete(`lock:${key}`);
      return;
    }
    await redisClient.del(`lock:${key}`);
  }
};

module.exports = redisService;