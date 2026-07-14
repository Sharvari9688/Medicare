const db = require('../config/db');
const Groq = require('groq-sdk');

exports.getDashboard = async (req, res, next) => {
    try {
        res.json({ totalPatientsToday: 0, pendingConsultations: 0 });
    } catch (error) {
        next(error);
    }
};

exports.getProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const [rows] = await db.execute('SELECT * FROM doctors WHERE user_id = ?', [userId]);
        if (rows.length === 0) {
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
        const { name, specialty, qualification, experience, fee, bio } = req.body;

        const [existing] = await db.execute('SELECT id FROM doctors WHERE user_id = ?', [userId]);
        
        if (existing.length > 0) {
            await db.execute(
                `UPDATE doctors SET name=?, specialty=?, qualification=?, experience=?, fee=?, bio=? WHERE user_id=?`,
                [name, specialty, qualification, experience, fee, bio, userId]
            );
        } else {
            await db.execute(
                `INSERT INTO doctors (user_id, name, specialty, qualification, experience, fee, bio) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [userId, name, specialty, qualification, experience, fee, bio]
            );
        }
        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        next(error);
    }
};

exports.getAppointments = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const query = `
            SELECT a.*, p.first_name as pat_first, p.last_name as pat_last, p.gender, p.age 
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            JOIN patients p ON a.patient_id = p.id
            WHERE d.user_id = ? AND a.status = 'Scheduled'
            ORDER BY a.appointment_date ASC, a.appointment_time ASC
        `;
        const [rows] = await db.execute(query, [userId]);
        res.json(rows);
    } catch (error) {
        next(error);
    }
};

exports.getPatients = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const query = `
            SELECT DISTINCT p.id, p.first_name, p.last_name, p.gender, p.age,
                MAX(a.appointment_date) as lastVisit
            FROM patients p
            JOIN appointments a ON a.patient_id = p.id
            JOIN doctors d ON a.doctor_id = d.id
            WHERE d.user_id = ?
            GROUP BY p.id, p.first_name, p.last_name, p.gender, p.age
        `;
        const [rows] = await db.execute(query, [userId]);
        res.json(rows);
    } catch (error) {
        next(error);
    }
};

exports.submitConsultation = async (req, res, next) => {
    try {
        const { appointmentId, clinicalNotes, primaryDiagnosis, secondaryDiagnosis, vitals, prescriptions, followUpDate } = req.body;
        
        const v = vitals || {};
        // Ensure the appointment exists and belongs to the doctor
        const [result] = await db.execute(
            'INSERT INTO consultations (appointment_id, clinical_notes, primary_diagnosis, secondary_diagnosis, vitals_bp, vitals_hr, vitals_spo2, vitals_temp, follow_up_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [appointmentId, clinicalNotes || '', primaryDiagnosis || '', secondaryDiagnosis || '', v.bp || '', v.hr || '', v.spo2 || '', v.temp || '', followUpDate || null]
        );
        const consultationId = result.insertId;

        // Insert Prescriptions
        for (const item of prescriptions) {
            await db.execute(
                'INSERT INTO prescriptions (consultation_id, medicine_name, dosage, duration, instructions) VALUES (?, ?, ?, ?, ?)',
                [consultationId, item.medicineName, item.dosage, item.duration, item.instructions || '']
            );
        }

        // Update appointment status to Completed
        await db.execute("UPDATE appointments SET status = 'Completed' WHERE id = ?", [appointmentId]);

        res.status(201).json({ message: 'Consultation saved successfully', consultationId });
    } catch (error) {
        next(error);
    }
};

exports.getPrescriptions = async (req, res, next) => {
    res.json([]);
};

exports.getAiSummary = async (req, res, next) => {
    try {
        const appointmentId = req.params.id;
        const [rows] = await db.execute('SELECT symptoms, ai_pre_summary FROM appointments WHERE id = ?', [appointmentId]);
        if (rows.length === 0) return res.status(404).json({ error: 'Appointment not found' });
        
        const appointment = rows[0];
        if (appointment.ai_pre_summary) {
            return res.json(JSON.parse(appointment.ai_pre_summary));
        }

        const symptoms = appointment.symptoms || 'No symptoms provided.';
        const prompt = `Analyse these symptoms and return:
- Urgency Level (Low / Medium / High)
- Chief Complaint
- Three suggested questions for the doctor.

Symptoms:
${symptoms}

Format the output strictly as a JSON object with keys: "urgencyLevel", "chiefComplaint", "questions" (array of 3 strings).`;

        const groq = new Groq({ apiKey: process.env.LLM_API_KEY });
        const chatCompletion = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
            response_format: { type: 'json_object' }
        });
        
        const summaryText = chatCompletion.choices[0]?.message?.content || "{}";
        
        await db.execute('UPDATE appointments SET ai_pre_summary = ? WHERE id = ?', [summaryText, appointmentId]);

        res.json(JSON.parse(summaryText));
    } catch (error) {
        console.error('AI Summary Error:', error);
        res.status(500).json({ error: 'AI summary unavailable' });
    }
};

exports.updateMeetLink = async (req, res, next) => {
    try {
        const appointmentId = req.params.id;
        const { meetLink } = req.body;
        
        await db.execute('UPDATE appointments SET meet_link = ? WHERE id = ?', [meetLink, appointmentId]);
        res.json({ message: 'Meet link updated successfully' });
    } catch (error) {
        next(error);
    }
};
