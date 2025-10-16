const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

const sendNotification = async (email, habitTitle, insight) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: `Reminder: ${habitTitle}`,
        text: `Time to do your habit "${habitTitle}"!\n\n${insight}`
    };
    await transporter.sendMail(mailOptions);
};

module.exports = sendNotification;
