const IORedis = require('ioredis');

const REDIS_BULLMQ = {
    HOST: 'redis-19180.c283.us-east-1-4.ec2.redns.redis-cloud.com',
    PORT: '19180',
    USERNAME: 'khoant',
    PASSWORD: 'Khoatrum@0175'
}

const redis = new IORedis({
    host: REDIS_BULLMQ.HOST,
    port: REDIS_BULLMQ.PORT,
    username: REDIS_BULLMQ.USERNAME,
    password: REDIS_BULLMQ.PASSWORD,
    maxRetriesPerRequest: null,
    // tls: {},
    // retryStrategy(times) { return Math.min(times * 200, 2000); },
});

redis.on('connect', () => console.log('🔌 connect: socket opened'));
redis.on('ready', () => console.log('✅ ready: authenticated & ready'));
redis.on('error', (err) => console.error('❌ error:', err.message));
redis.on('reconnecting', (ms) => console.log('⏳ reconnecting in', ms, 'ms'));
redis.on('end', () => console.log('🔚 end'));

function ensureRedisReady() {
    return new Promise((resolve, reject) => {
        if (redis.status === 'ready') return resolve(redis);
        const onReady = () => {
            cleanup();
            resolve(redis);
        };
        const onErr = (e) => {
            cleanup();
            reject(e);
        };
        const cleanup = () => {
            redis.off('ready', onReady);
            redis.off('error', onErr);
        };
        redis.once('ready', onReady);
        redis.once('error', onErr);
    });
}

module.exports = {
    redis,
    ensureRedisReady,
};