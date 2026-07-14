const db = require('../config/db');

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

        // Map to what frontend expects, filling in defaults for missing fields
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
                rating: 4.5, // Placeholder
                reviews: Math.floor(Math.random() * 100) + 10, // Placeholder
                experience: d.experience || 5,
                languages: ["English", "Hindi"], // Placeholder
                fee: d.fee || 500,
                available: !leaveDocIds.has(d.id),
                initials: initials,
                color: "bg-primary/10 text-primary",
                bio: d.bio
            };
        });

        res.json(formattedDoctors);
    } catch (error) {
        next(error);
    }
};
