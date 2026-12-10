const Redis = require('ioredis');
const redis = new Redis(process.env.REDIS_URL || 'redis://redis:6379', { maxRetriesPerRequest: 3, enableReadyCheck: true });
redis.on('error', error => console.error('Redis connection error:', error.message));
module.exports = redis;
