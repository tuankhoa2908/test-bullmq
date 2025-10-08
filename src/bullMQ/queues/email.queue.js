const { Queue } = require('bullmq');

const { redis } = require('../../configs/redis.config');

const config = require('../../configs/app_server.config');

const { EMAIL_QUEUE_NAME } = config.BULLMQ;

const emailQueue = new Queue(EMAIL_QUEUE_NAME, {
    connection: redis,
});

module.exports = {
    EMAIL_QUEUE_NAME,
    emailQueue,
};