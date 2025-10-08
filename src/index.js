// src/index.js
const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const bodyParser = require('body-parser');

const config = require('./configs/app_server.config');
const { redis, ensureRedisReady } = require('./configs/redis.config');
const indexRouter = require('./routes/index.route');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(morgan('dev'));
app.use(helmet());
app.use(cors());

// Route kiểm tra nhanh Redis
app.get('/redis/health', async (req, res) => {
    try {
        const pong = await redis.ping();
        res.json({ ok: true, redis: pong });
    } catch (e) {
        res.status(500).json({ ok: false, error: e.message });
    }
});

const port = config.PORT || 8080;

app.use('/api', indexRouter);

async function bootstrap() {
    try {
        await ensureRedisReady();
        app.locals.redis = redis;

        const server = app.listen(port, () => {
            console.log(`API listening on http://localhost:${port}`);
        });

        const shutdown = async () => {
            console.log('\nShutting down...');
            try { await redis.quit(); } catch { /* ignore */ }
            server.close(() => process.exit(0));
            setTimeout(() => process.exit(0), 1500);
        };
        process.on('SIGINT', shutdown);
        process.on('SIGTERM', shutdown);
    } catch (e) {
        console.error('Failed to connect Redis:', e.message);
        process.exit(1);
    }
}

bootstrap();
