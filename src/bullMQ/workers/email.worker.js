const { Worker, QueueEvents } = require('bullmq');
const config = require('../../configs/app_server.config');
const { redis } = require('../../configs/redis.config');
const { gmailTransporter } = require('../../helpers/email.helper');
const { emailQueue } = require('../queues/email.queue');

const { EMAIL_QUEUE_NAME } = config.BULLMQ;

async function logQueueSnapshot(label = 'snapshot') {
    try {
        const counts = await emailQueue.getJobCounts(
            'waiting',
            'active',
            'delayed',
            'completed',
            'failed'
        );

        // Lấy tối đa 50 job đầu trong hàng chờ để xem backlog
        const waitingJobs = await emailQueue.getJobs(['waiting'], 0, 49);

        console.log(
            `[queue:${label}] counts ->`,
            `waiting=${counts.waiting ?? 0},`,
            `active=${counts.active ?? 0},`,
            `delayed=${counts.delayed ?? 0},`,
            `completed=${counts.completed ?? 0},`,
            `failed=${counts.failed ?? 0}`
        );

        if (waitingJobs.length === 0) {
            console.log(`[queue:${label}] waiting list: (empty)`);
        } else {
            const preview = waitingJobs.map((j, idx) => ({
                idx,
                id: j.id,
                name: j.name,
                // Thời điểm job được tạo/đưa vào queue
                ts: new Date(j.timestamp).toISOString(),
                data: (() => {
                    try {
                        const { to, subject } = j.data || {};
                        return { to, subject };
                    } catch {
                        return undefined;
                    }
                })(),
            }));
            console.log(`[queue:${label}] waiting list (max 50):\n`, preview);
        }
    } catch (err) {
        console.error(`[queue:${label}] snapshot error:`, err);
    }
}

// Worker: xử lý tuần tự, mô phỏng tốn 30s
const worker = new Worker(
    EMAIL_QUEUE_NAME,
    async (job) => {
        const { to, subject, text, html } = job.data || {};
        if (!to || !subject || (!text && !html)) {
            throw new Error('Thiếu trường bắt buộc: to, subject và text hoặc html');
        }

        const PROCESS_MS = 30000;
        console.log(`[email.worker] start job ${job.id} (name=${job.name}) -> simulate ${PROCESS_MS}ms`);
        await new Promise((resolve) => setTimeout(resolve, PROCESS_MS));

        // Gửi email thật (có thể thay bằng giả lập nếu test lâu)
        const transporter = gmailTransporter();
        const info = await transporter.sendMail({
            from: config.EMAIL.HOST || 'tuankhoa2908@gmail.com',
            to,
            subject,
            text,
            html,
        });

        console.log(`[email.worker] end job ${job.id}`);
        return {
            messageId: info.messageId,
            accepted: info.accepted,
            rejected: info.rejected,
            previewUrl: typeof info?.previewUrl === 'string' ? info.previewUrl : null,
        };
    },
    {
        connection: redis,
        concurrency: 1, // đảm bảo chỉ 1 job chạy tại 1 thời điểm
    }
);

// Lắng nghe sự kiện hàng đợi để log snapshot mỗi lần có biến động
const events = new QueueEvents(EMAIL_QUEUE_NAME, { connection: redis });

events.on('waiting', async ({ jobId }) => {
    console.log(`[email.worker] waiting -> job ${jobId}`);
    await logQueueSnapshot(`waiting:${jobId}`);
});

events.on('active', async ({ jobId }) => {
    console.log(`[email.worker] active -> job ${jobId}`);
    await logQueueSnapshot(`active:${jobId}`);
});

events.on('completed', async ({ jobId }) => {
    console.log(`[email.worker] completed -> job ${jobId}`);
    await logQueueSnapshot(`completed:${jobId}`);
});

events.on('failed', async ({ jobId, failedReason }) => {
    console.error(`[email.worker] failed -> job ${jobId}: ${failedReason}`);
    await logQueueSnapshot(`failed:${jobId}`);
});

// Tuỳ chọn: log định kỳ 10s để theo dõi realtime, kể cả khi không có sự kiện
setInterval(() => {
    logQueueSnapshot('interval-10s');
}, 10_000);

module.exports = worker;
