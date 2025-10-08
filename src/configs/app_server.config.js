const config = {};

config.PORT = 8080;

config.EMAIL = {
    HOST: 'smtp.gmail.com',
    PORT: 465,
    SECURE: true,
    USER: 'tuankhoa2908@gmail.com',
    PASS: 'hjoeijvzchoeuyyy',
}

config.BULLMQ = {
    EMAIL_QUEUE_NAME: 'email_send',
    MULTI_EMAIL: 'multi_email',
}

module.exports = config