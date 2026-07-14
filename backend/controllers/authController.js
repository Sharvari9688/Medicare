const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const User = require('../models/User');

// ─── Register ──────────────────────────────────────────────────────────────
exports.register = async (req, res, next) => {
    try {
        const { first_name, last_name, email, phone, password, role } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({ error: 'Email already in use.' });
        }

        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);
        const userRole = role || 'patient';

        const userId = await User.create({ email, password_hash, role: userRole });

        // If patient, also seed the patients table with name/phone
        if (userRole === 'patient' && first_name) {
            await db.execute(
                'INSERT INTO patients (user_id, first_name, last_name, phone) VALUES (?, ?, ?, ?)',
                [userId, first_name, last_name || '', phone || '']
            );
        }

        res.status(201).json({ message: 'User registered successfully', userId });
    } catch (error) {
        next(error);
    }
};

// ─── Login ─────────────────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: { id: user.id, email: user.email, role: user.role }
        });
    } catch (error) {
        next(error);
    }
};

// ─── Forgot Password ───────────────────────────────────────────────────────
exports.forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ error: 'Email is required.' });

        const user = await User.findByEmail(email);
        if (!user) {
            // Always return success to prevent email enumeration
            return res.json({ message: 'If that email exists, a reset code has been sent.' });
        }

        // Generate a simple 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Store OTP in database
        await db.execute(
            'UPDATE users SET reset_otp = ?, reset_otp_expiry = ? WHERE id = ?',
            [otp, expiry, user.id]
        );

        // In production, send via Nodemailer. For now, log to console.
        console.log(`[OTP for ${email}]: ${otp}`);

        res.json({ message: 'Reset code sent to your email.' });
    } catch (error) {
        next(error);
    }
};

// ─── Verify OTP ────────────────────────────────────────────────────────────
exports.verifyOtp = async (req, res, next) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) return res.status(400).json({ error: 'Email and OTP are required.' });

        const [rows] = await db.execute(
            'SELECT id, reset_otp, reset_otp_expiry FROM users WHERE email = ?',
            [email]
        );

        if (rows.length === 0) return res.status(404).json({ error: 'User not found.' });

        const user = rows[0];
        if (user.reset_otp !== otp) return res.status(400).json({ error: 'Invalid OTP.' });
        if (new Date() > new Date(user.reset_otp_expiry)) return res.status(400).json({ error: 'OTP has expired.' });

        // Issue a short-lived reset token
        const resetToken = jwt.sign({ id: user.id, purpose: 'reset' }, process.env.JWT_SECRET, { expiresIn: '15m' });

        // Clear the OTP
        await db.execute('UPDATE users SET reset_otp = NULL, reset_otp_expiry = NULL WHERE id = ?', [user.id]);

        res.json({ message: 'OTP Verified', resetToken });
    } catch (error) {
        next(error);
    }
};

// ─── Reset Password ────────────────────────────────────────────────────────
exports.resetPassword = async (req, res, next) => {
    try {
        const { resetToken, newPassword } = req.body;
        if (!resetToken || !newPassword) return res.status(400).json({ error: 'Token and new password are required.' });

        let decoded;
        try {
            decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
        } catch {
            return res.status(400).json({ error: 'Invalid or expired reset token.' });
        }

        if (decoded.purpose !== 'reset') return res.status(400).json({ error: 'Invalid token purpose.' });

        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(newPassword, salt);
        await db.execute('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash, decoded.id]);

        res.json({ message: 'Password reset successfully.' });
    } catch (error) {
        next(error);
    }
};
