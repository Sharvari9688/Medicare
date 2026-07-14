const db = require('../config/db');
const Groq = require('groq-sdk');

exports.getDashboard = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const query = `
            SELECT a.*, d.name as doc_name, d.specialty 
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            JOIN doctors d ON a.doctor_id = d.id
            WHERE p.user_id = ? AND a.status = 'Scheduled' AND a.appointment_date >= CURDATE()
            ORDER BY a.appointment_date ASC, a.appointment_time ASC
            LIMIT 1
        `;
        const [rows] = await db.execute(query, [userId]);
        
        res.json({
            upcomingAppointment: rows.length > 0 ? rows[0] : null,
            notifications: 0
        });
    } catch (error) {
        next(error);
    }
};

exports.getProfile = async (req, res, next) => {
    try {
        const userId = req.user.id; // From JWT middleware
        const [rows] = await db.execute('SELECT * FROM patients WHERE user_id = ?', [userId]);
        if (rows.length === 0) {
            // Return basic user info if patient profile isn't fully created yet
            const [users] = await db.execute('SELECT email FROM users WHERE id = ?', [userId]);
            return res.json({ email: users[0].email });
        }
        res.json(rows[0]);
    } catch (error) {
        next(error);
    }
};

exports.updateProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { first_name, last_name, phone, address, date_of_birth, gender, blood_group } = req.body;

        // Check if profile exists
        const [existing] = await db.execute('SELECT id FROM patients WHERE user_id = ?', [userId]);
        
        if (existing.length > 0) {
            await db.execute(
                `UPDATE patients SET first_name=?, last_name=?, phone=?, address=?, date_of_birth=?, gender=?, blood_group=? WHERE user_id=?`,
                [first_name, last_name, phone, address, date_of_birth, gender, blood_group, userId]
            );
        } else {
            await db.execute(
                `INSERT INTO patients (user_id, first_name, last_name, phone, address, date_of_birth, gender, blood_group) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [userId, first_name, last_name, phone, address, date_of_birth, gender, blood_group]
            );
        }
        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        next(error);
    }
};

exports.getDoctors = async (req, res, next) => {
    try {
        const { date } = req.query;
        let query = 'SELECT id, user_id, name, specialty, qualification, experience, fee, bio FROM doctors';
        let params = [];

        if (date) {
            query = `
                SELECT id, user_id, name, specialty, qualification, experience, fee, bio 
                FROM doctors 
                WHERE id NOT IN (
                    SELECT doctor_id FROM doctor_leaves WHERE leave_date = ? AND status = 'Approved'
                )
            `;
            params.push(date);
        }

        const [rows] = await db.execute(query, params);
        
        // Check leaves for today to set "available" field dynamically
        const todayStr = new Date().toISOString().split('T')[0];
        const [leaves] = await db.execute(
            "SELECT doctor_id FROM doctor_leaves WHERE leave_date = ? AND status = 'Approved'",
            [todayStr]
        );
        const leaveDocIds = new Set(leaves.map(l => l.doctor_id));

        const formattedDoctors = rows.map(d => {
            const nameParts = d.name.split(' ');
            const initials = nameParts.length > 1 
                ? (nameParts[0][0] + nameParts[1][0]).toUpperCase()
                : d.name.substring(0, 2).toUpperCase();

            return {
                id: d.id,
                name: d.name.startsWith('Dr.') ? d.name : `Dr. ${d.name}`,
                specialty: d.specialty || 'General',
                qualification: d.qualification || 'MBBS',
                rating: 4.5,
                reviews: Math.floor(Math.random() * 100) + 10,
                experience: d.experience || 5,
                languages: ["English", "Hindi"],
                fee: d.fee || 500,
                available: !leaveDocIds.has(d.id),
                initials: initials,
                color: "bg-primary/10 text-primary",
                bio: d.bio,
                hours: "Mon - Sat (9am - 7pm)"
            };
        });

        res.json(formattedDoctors);
    } catch (error) {
        next(error);
    }
};

exports.getDoctorLeaves = async (req, res, next) => {
    try {
        const { id } = req.params;
        const [rows] = await db.execute(
            "SELECT leave_date FROM doctor_leaves WHERE doctor_id = ? AND status = 'Approved'",
            [id]
        );
        res.json(rows);
    } catch (error) {
        next(error);
    }
};

exports.bookAppointment = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { doctorId, appointmentDate, appointmentTime, symptoms } = req.body;
        
        // Find patient ID
        const [patients] = await db.execute('SELECT id FROM patients WHERE user_id = ?', [userId]);
        const patientId = patients.length > 0 ? patients[0].id : null;
        
        if (!patientId) {
            return res.status(400).json({ error: 'Please complete your profile before booking.' });
        }

        // Check if the doctor is on leave on the selected date
        const [leaves] = await db.execute(
            "SELECT id FROM doctor_leaves WHERE doctor_id = ? AND leave_date = ? AND status = 'Approved'",
            [doctorId, appointmentDate]
        );
        if (leaves.length > 0) {
            return res.status(400).json({ error: 'Doctor is on leave on this date.' });
        }

        const [result] = await db.execute(
            'INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status, symptoms) VALUES (?, ?, ?, ?, ?, ?)',
            [patientId, doctorId, appointmentDate, appointmentTime, 'Scheduled', symptoms]
        );

        res.status(201).json({ message: 'Appointment booked successfully', appointmentId: result.insertId });
    } catch (error) {
        next(error);
    }
};

exports.getAppointments = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const query = `
            SELECT a.*, d.name as doc_name, d.specialty 
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            JOIN doctors d ON a.doctor_id = d.id
            WHERE p.user_id = ?
            ORDER BY a.appointment_date ASC, a.appointment_time ASC
        `;
        const [rows] = await db.execute(query, [userId]);
        res.json(rows);
    } catch (error) {
        next(error);
    }
};

exports.getRecords = async (req, res, next) => {
    res.json([]); // Placeholder
};

exports.getPrescriptions = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const query = `
            SELECT pr.id, pr.medicine_name as name, pr.dosage, pr.duration, pr.instructions,
                   d.name as doc_name, a.appointment_date
            FROM prescriptions pr
            JOIN consultations c ON pr.consultation_id = c.id
            JOIN appointments a ON c.appointment_id = a.id
            JOIN doctors d ON a.doctor_id = d.id
            JOIN patients p ON a.patient_id = p.id
            WHERE p.user_id = ?
            ORDER BY a.appointment_date DESC
        `;
        const [rows] = await db.execute(query, [userId]);
        const formatted = rows.map(r => {
            const parts = (r.dosage || '').split('-');
            return {
                ...r,
                morning: parts[0] === '1',
                afternoon: parts[1] === '1',
                night: parts[2] === '1'
            };
        });
        res.json(formatted);
    } catch (error) {
        next(error);
    }
};

exports.getAiSummaries = async (req, res, next) => {
    try {
        const appointmentId = req.params.id;
        const [rows] = await db.execute(`
            SELECT a.ai_post_summary, c.clinical_notes, c.primary_diagnosis, c.secondary_diagnosis, p.medicine_name, p.dosage, p.duration, p.instructions
            FROM appointments a
            LEFT JOIN consultations c ON a.id = c.appointment_id
            LEFT JOIN prescriptions p ON c.id = p.consultation_id
            WHERE a.id = ?
        `, [appointmentId]);

        if (rows.length === 0) return res.status(404).json({ error: 'Appointment not found' });
        
        if (rows[0].ai_post_summary) {
            return res.json({ summary: rows[0].ai_post_summary });
        }

        const clinicalNotes = rows[0].clinical_notes || 'No clinical notes provided.';
        const diagnosis = `${rows[0].primary_diagnosis || ''} ${rows[0].secondary_diagnosis || ''}`.trim() || 'No specific diagnosis.';
        
        const uniquePrescriptions = [];
        const seen = new Set();
        for (const r of rows) {
            if (r.medicine_name && !seen.has(r.medicine_name)) {
                seen.add(r.medicine_name);
                uniquePrescriptions.push(`${r.medicine_name} - ${r.dosage} for ${r.duration} (${r.instructions})`);
            }
        }
        const prescriptions = uniquePrescriptions.length > 0 ? uniquePrescriptions.join('\\n') : 'No prescriptions.';

        const prompt = `Convert these clinical notes into a patient-friendly summary with medication schedule and follow-up steps.

Diagnosis:
${diagnosis}

Prescription:
${prescriptions}

Clinical Notes:
${clinicalNotes}`;

        const groq = new Groq({ apiKey: process.env.LLM_API_KEY });
        const chatCompletion = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
        });
        
        const summaryText = chatCompletion.choices[0]?.message?.content || "";
        
        await db.execute('UPDATE appointments SET ai_post_summary = ? WHERE id = ?', [summaryText, appointmentId]);

        res.json({ summary: summaryText });
    } catch (error) {
        console.error('AI Summary Error:', error);
        res.status(500).json({ error: 'AI summary unavailable' });
    }
};
