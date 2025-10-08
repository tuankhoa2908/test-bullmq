const router = require('express').Router();

const { emailQueue } = require('../bullMQ/queues/email.queue');

router.post('/send-once', async (req, res) => {
    try {
        const { to, subject, text, html } = req.body || {};
        if (!to || !subject || (!text && !html)) {
            return res.status(400).json({
                error: 'Thiếu trường bắt buộc. Cần có: to, subject và text hoặc html.',
            });
        }

        const job = await emailQueue.add('send-once', { to, subject, text, html });
        return res.status(200).json({
            message: 'Đã xếp hàng gửi email (send-once).',
            jobId: job.id,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json(error);
    }
});

router.post('/send-every-minute', async (req, res) => {
    try {
        const { to, subject, text, html } = req.body || {};
        if (!to || !subject || (!text && !html)) {
            return res.status(400).json({
                error: 'Thiếu trường bắt buộc. Cần có: to, subject và text hoặc html.',
            });
        }

        const jobId = `repeat:${to}:${subject}`;

        await emailQueue.add(
            'send-every-minute',
            { to, subject, text, html },
            {
                jobId,
                repeat: { every: 60000 },
                removeOnComplete: true,
                removeOnFail: false,
            }
        );

        return res.status(200).json({
            message: 'Đã lên lịch gửi email mỗi phút.',
            jobId,
            repeat: 'every 60000ms',
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json(error);
    }
});

router.post('/send-every-20s', async (req, res) => {
    try {
        const { to, subject, text, html } = req.body || {};
        if (!to || !subject || (!text && !html)) {
            return res.status(400).json({
                error: 'Thiếu trường bắt buộc. Cần có: to, subject và text hoặc html.',
            });
        }

        const jobId = `repeat20s:${to}:${subject}`;

        await emailQueue.add(
            'send-every-20s',
            { to, subject, text, html },
            {
                jobId,
                repeat: { every: 20000 },
                removeOnComplete: true,
                removeOnFail: false,
            }
        );


        return res.status(200).json({
            message: 'Đã lên lịch gửi email mỗi 20s.',
            jobId,
            repeat: 'every 20000ms',
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json(error);
    }
})

module.exports = router;