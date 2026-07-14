const db = require('../config/db');
const bcrypt = require('bcryptjs');

exports.getDashboard = async (req, res, next) => {
    try {
        const [[{ totalDoctors }]] = await db.execute('SELECT COUNT(*) as totalDoctors FROM doctors');
        const [[{ totalPatients }]] = await db.execute('SELECT COUNT(*) as totalPatients FROM patients');
        const [[{ totalAppointments }]] = await db.execute('SELECT COUNT(*) as totalAppointments FROM appointments');
        res.json({ totalDoctors, totalPatients, totalAppointments, totalRevenue: 0 });
    } catch (error) {
        next(error);
    }
};

exports.getProfile = async (req, res, next) => {
    try {
        const [rows] = await db.execute('SELECT id, email, role, created_at FROM users WHERE id = ?', [req.user.id]);
        res.json(rows[0]);
    } catch (error) {
        next(error);
    }
};

// ----- DOCTORS -----
exports.getAllDoctors = async (req, res, next) => {
    try {
        const [rows] = await db.execute(`
            SELECT d.*, u.email FROM doctors d
            JOIN users u ON d.user_id = u.id
        `);
        res.json(rows);
    } catch (error) {
        next(error);
    }
};

exports.createDoctor = async (req, res, next) => {
    try {
        const { name, specialty, email, password, phone, experience, fee, qualification } = req.body;
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        const [userResult] = await db.execute(
            "INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'doctor')",
            [email, password_hash]
        );
        const userId = userResult.insertId;

        // Split name into first and last
        const nameParts = name.split(' ');
        const first_name = nameParts[0] || name;
        const last_name = nameParts.slice(1).join(' ') || '';

        const [docResult] = await db.execute(
            'INSERT INTO doctors (user_id, name, specialty, qualification, experience, fee, phone) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [userId, name, specialty, qualification || '', experience, fee, phone || '']
        );

        res.status(201).json({ message: 'Doctor created successfully', doctorId: docResult.insertId });
    } catch (error) {
        next(error);
    }
};

exports.updateDoctor = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, specialty, qualification, experience, fee, phone } = req.body;

        await db.execute(
            'UPDATE doctors SET name=?, specialty=?, qualification=?, experience=?, fee=?, phone=? WHERE id=?',
            [name, specialty, qualification, experience, fee, phone, id]
        );
        res.json({ message: 'Doctor updated successfully' });
    } catch (error) {
        next(error);
    }
};

exports.deleteDoctor = async (req, res, next) => {
    try {
        const { id } = req.params;
        // Get user_id then delete
        const [doc] = await db.execute('SELECT user_id FROM doctors WHERE id = ?', [id]);
        if (doc.length === 0) return res.status(404).json({ error: 'Doctor not found' });

        await db.execute('DELETE FROM doctors WHERE id = ?', [id]);
        await db.execute('DELETE FROM users WHERE id = ?', [doc[0].user_id]);
        res.json({ message: 'Doctor removed successfully' });
    } catch (error) {
        next(error);
    }
};

// ----- PATIENTS -----
exports.getAllPatients = async (req, res, next) => {
    try {
        const [rows] = await db.execute(`
            SELECT p.*, u.email FROM patients p
            JOIN users u ON p.user_id = u.id
        `);
        res.json(rows);
    } catch (error) {
        next(error);
    }
};

exports.deletePatient = async (req, res, next) => {
    try {
        const { id } = req.params;
        const [patient] = await db.execute('SELECT user_id FROM patients WHERE id = ?', [id]);
        if (patient.length === 0) return res.status(404).json({ error: 'Patient not found' });

        await db.execute('DELETE FROM users WHERE id = ?', [patient[0].user_id]);
        res.json({ message: 'Patient removed successfully' });
    } catch (error) {
        next(error);
    }
};

// ----- APPOINTMENTS -----
exports.getAllAppointments = async (req, res, next) => {
    try {
        const [rows] = await db.execute(`
            SELECT a.*, 
                CONCAT(p.first_name, ' ', p.last_name) as patient_name,
                d.name as doctor_name,
                d.specialty
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            JOIN doctors d ON a.doctor_id = d.id
            ORDER BY a.appointment_date DESC
        `);
        res.json(rows);
    } catch (error) {
        next(error);
    }
};

// ----- LEAVES -----
exports.getAllLeaves = async (req, res, next) => {
    try {
        const [rows] = await db.execute(`
            SELECT l.*, d.name as doctor_name,
                   (SELECT COUNT(*) FROM appointments WHERE doctor_id = l.doctor_id AND appointment_date = l.leave_date) as appointments
            FROM doctor_leaves l
            JOIN doctors d ON l.doctor_id = d.id
            ORDER BY l.leave_date DESC
        `);
        res.json(rows);
    } catch (error) {
        next(error);
    }
};

exports.markLeave = async (req, res, next) => {
    try {
        const { doctorId, date, type, duration, reason } = req.body;

        // Count affected appointments on that date
        const [[{ count }]] = await db.execute(
            'SELECT COUNT(*) as count FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND status = "Scheduled"',
            [doctorId, date]
        );

        // Mark appointments as cancelled
        if (count > 0) {
            await db.execute(
                'UPDATE appointments SET status = "Cancelled" WHERE doctor_id = ? AND appointment_date = ? AND status = "Scheduled"',
                [doctorId, date]
            );
        }

        // Insert the leave record
        const [result] = await db.execute(
            'INSERT INTO doctor_leaves (doctor_id, leave_date, leave_type, duration, reason, status) VALUES (?, ?, ?, ?, ?, "Approved")',
            [doctorId, date, type, duration, reason]
        );

        res.status(201).json({ message: 'Leave marked successfully', leaveId: result.insertId, cancelledAppointments: count });
    } catch (error) {
        next(error);
    }
};

exports.deleteLeave = async (req, res, next) => {
    try {
        const { id } = req.params;
        await db.execute('DELETE FROM doctor_leaves WHERE id = ?', [id]);
        res.json({ message: 'Leave deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// ----- SPECIALIZATIONS -----
exports.getSpecializations = async (req, res, next) => {
    try {
        const [rows] = await db.execute('SELECT s.*, COUNT(d.id) as count FROM specializations s LEFT JOIN doctors d ON d.specialty = s.name GROUP BY s.id');
        res.json(rows);
    } catch (error) {
        next(error);
    }
};

exports.addSpecialization = async (req, res, next) => {
    try {
        const { name, description, icon } = req.body;
        const [result] = await db.execute('INSERT INTO specializations (name, description, icon) VALUES (?, ?, ?)', [name, description || '', icon || '']);
        res.status(201).json({ message: 'Specialization added', id: result.insertId });
    } catch (error) {
        next(error);
    }
};
