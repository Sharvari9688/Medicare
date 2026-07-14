const db = require('../config/db');

exports.submitContact = async (req, res, next) => {
    try {
        const { first_name, last_name, email, subject, message } = req.body;
        if (!email || !message) {
            return res.status(400).json({ error: 'Email and message are required.' });
        }

        await db.execute(
            'INSERT INTO contact_messages (first_name, last_name, email, subject, message) VALUES (?, ?, ?, ?, ?)',
            [first_name || '', last_name || '', email, subject || '', message]
        );

        res.status(201).json({ message: 'Message received. We will be in touch shortly.' });
    } catch (error) {
        next(error);
    }
};
