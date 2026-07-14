const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.use(requireRole('admin'));

router.get('/dashboard', adminController.getDashboard);
router.get('/profile', adminController.getProfile);

// Doctors
router.get('/doctors', adminController.getAllDoctors);
router.post('/doctors', adminController.createDoctor);
router.put('/doctors/:id', adminController.updateDoctor);
router.delete('/doctors/:id', adminController.deleteDoctor);

// Patients
router.get('/patients', adminController.getAllPatients);
router.delete('/patients/:id', adminController.deletePatient);

// Appointments
router.get('/appointments', adminController.getAllAppointments);

// Leaves
router.get('/leaves', adminController.getAllLeaves);
router.post('/leaves', adminController.markLeave);
router.delete('/leaves/:id', adminController.deleteLeave);

// Specializations
router.get('/specializations', adminController.getSpecializations);
router.post('/specializations', adminController.addSpecialization);

module.exports = router;
