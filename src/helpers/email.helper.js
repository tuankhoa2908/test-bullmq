const nodeMailer = require('nodemailer');
const config = require('../configs/app_server.config');

const gmailTransporter = () => {
    return nodeMailer.createTransport({
        host: config.EMAIL.HOST,
        port: config.EMAIL.PORT,
        secure: config.EMAIL.SECURE,
        auth: {
            user: config.EMAIL.USER,
            pass: config.EMAIL.PASS,
        }
    })
}

module.exports = {
    gmailTransporter,
}