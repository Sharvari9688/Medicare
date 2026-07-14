const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// All doctor routes require authentication and doctor role
router.use(verifyToken);
router.use(requireRole('doctor'));

router.get('/dashboard', doctorController.getDashboard);
router.get('/profile', doctorController.getProfile);
router.put('/profile', doctorController.updateProfile);
router.get('/appointments', doctorController.getAppointments);
router.get('/patients', doctorController.getPatients);
router.post('/consultation', doctorController.submitConsultation);
router.get('/prescriptions', doctorController.getPrescriptions);
router.get('/appointments/:id/pre-ai-summary', doctorController.getAiSummary);
router.put('/appointments/:id/meet-link', doctorController.updateMeetLink);

module.exports = router;
