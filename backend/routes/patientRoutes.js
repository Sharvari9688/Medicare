const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// All patient routes require authentication and patient role
router.use(verifyToken);
router.use(requireRole('patient'));

router.get('/dashboard', patientController.getDashboard);
router.get('/profile', patientController.getProfile);
router.put('/profile', patientController.updateProfile);
router.get('/doctors', patientController.getDoctors);
router.get('/doctors/:id/leaves', patientController.getDoctorLeaves);
router.post('/appointments', patientController.bookAppointment);
router.get('/appointments', patientController.getAppointments);
router.get('/records', patientController.getRecords);
router.get('/prescriptions', patientController.getPrescriptions);
router.get('/appointments/:id/post-ai-summary', patientController.getAiSummaries);

module.exports = router;
