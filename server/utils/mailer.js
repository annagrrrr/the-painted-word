const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

async function sendVerificationEmail(to, code) {
    await transporter.sendMail({
        from: `"the painted word" <${process.env.EMAIL_USER}>`,
        to,
        subject: 'Your verification code',
        html: `
            <p>Your verification code is:</p>
            <h2>${code}</h2>
            <p>enter it.</p>
        `
    });
}

module.exports = { sendVerificationEmail };
