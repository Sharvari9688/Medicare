# MediCare Platform API Documentation

This document contains all API specifications formatted in detailed tables for easy reading and quick reference.

## 1. Authentication & Public APIs

| Method | Endpoint | Description | Request Body | Expected Response | Auth |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Registers a new user account (patient/doctor). | `{"first_name": "John", "last_name": "Doe", "email": "john@example.com", "phone": "+919876543210", "password": "pass", "role": "patient"}` | **201 Created**<br>`{"message": "User registered successfully", "userId": 1}` | None |
| **POST** | `/api/auth/login` | Authenticates a user and returns a JWT token. | `{"email": "john@example.com", "password": "pass"}` | **200 OK**<br>`{"token": "jwt...", "user": {"id": 1, "role": "patient"}}` | None |
| **POST** | `/api/auth/verify-otp` | Verifies OTP (if 2FA is enabled). | `{"email": "admin@example.com", "otp": "123456"}` | **200 OK**<br>`{"message": "OTP Verified", "token": "jwt..."}` | None |
| **POST** | `/api/auth/forgot-password` | Initiates password reset flow. | `{"email": "john@example.com"}` | **200 OK**<br>`{"message": "Reset link sent"}` | None |
| **POST** | `/api/support/contact` | Submits a message from the contact form. | `{"name": "Jane", "email": "jane@example.com", "subject": "Help", "message": "..."}` | **201 Created**<br>`{"message": "Message sent"}` | None |
| **GET** | `/api/landing/testimonials` | Fetches auto-rotating testimonials for the landing page. | None | **200 OK**<br>`[{"id": 1, "quote": "...", "author": "..."}]` | None |

## 2. Admin Portal APIs

*Base URL: `/api/admin`*

| Method | Endpoint | Description | Request Body | Expected Response | Auth |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **GET** | `/dashboard` | Fetches aggregate admin metrics. | None | **200 OK**<br>`{"totalPatients": 120, "activeDoctors": 15, "appointmentsToday": 45, "revenue": 15000}` | Admin JWT |
| **GET** | `/doctors` | Lists all registered doctors. | None | **200 OK**<br>`[{"id": 1, "name": "Dr. Smith", "specialty": "Cardiology", "fee": 500, "experience": 10}]` | Admin JWT |
| **POST** | `/doctors` | Adds a new doctor to the system. | `{"name": "Dr. Adams", "specialty": "Neurology", "email": "adams@med.com", "password": "pass", "phone": "123", "qualification": "MD", "experience": 8, "fee": 600}` | **201 Created**<br>`{"message": "Doctor registered successfully", "doctorId": 2}` | Admin JWT |
| **DELETE** | `/doctors/:id` | Deletes a doctor account. | None | **200 OK**<br>`{"message": "Doctor removed"}` | Admin JWT |
| **GET** | `/patients` | Lists all registered patients. | None | **200 OK**<br>`[{"id": 1, "first_name": "Jane", "last_name": "Doe", "email": "jane@example.com"}]` | Admin JWT |
| **GET** | `/appointments` | Fetches all platform appointments. | None | **200 OK**<br>`[{"id": 1, "patient_name": "Jane Doe", "doctor_name": "Smith", "status": "Scheduled"}]` | Admin JWT |
| **GET** | `/leaves` | Lists all doctor leave records. | None | **200 OK**<br>`[{"id": 1, "doctorName": "Dr. Smith", "date": "2026-07-20", "type": "Personal"}]` | Admin JWT |
| **POST** | `/leaves` | Marks a leave for a doctor. | `{"doctorId": 1, "date": "2026-07-20", "type": "Personal", "duration": "Full-day", "reason": "Sick"}` | **201 Created**<br>`{"message": "Leave marked", "cancelledAppointments": 3}` | Admin JWT |
| **DELETE** | `/leaves/:id` | Removes a leave record. | None | **200 OK**<br>`{"message": "Leave deleted"}` | Admin JWT |
| **GET** | `/specializations` | Fetches configured medical specialties. | None | **200 OK**<br>`[{"id": 1, "name": "Cardiology", "icon": "Heart", "count": 5}]` | Admin JWT |

## 3. Doctor Portal APIs

*Base URL: `/api/doctor`*

| Method | Endpoint | Description | Request Body | Expected Response | Auth |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **GET** | `/dashboard` | Fetches daily doctor metrics. | None | **200 OK**<br>`{"totalPatientsToday": 10, "pendingConsultations": 4}` | Doctor JWT |
| **GET** | `/profile` | Fetches the doctor's profile data. | None | **200 OK**<br>`{"id": 1, "name": "Dr. Smith", "specialty": "Cardiology", "bio": "..."}` | Doctor JWT |
| **PUT** | `/profile` | Updates the doctor's public profile. | `{"name": "Dr. Smith", "specialty": "Cardiology", "qualification": "MD", "experience": 10, "fee": 500, "bio": "Updated bio"}` | **200 OK**<br>`{"message": "Profile updated successfully"}` | Doctor JWT |
| **GET** | `/appointments` | Fetches today's appointments for the doctor. | None | **200 OK**<br>`[{"id": 1, "pat_first": "Jane", "pat_last": "Doe", "appointment_time": "10:00", "status": "Scheduled"}]` | Doctor JWT |
| **GET** | `/patients` | Lists patients seen by the doctor. | None | **200 OK**<br>`[{"id": 1, "first_name": "Jane", "last_name": "Doe", "lastVisit": "2026-06-12"}]` | Doctor JWT |
| **POST** | `/consultation` | Submits a completed consultation. | `{"appointmentId": 12, "clinicalNotes": "Fever", "primaryDiagnosis": "Viral", "vitals": {"bp": "120/80", "hr": 70, "spo2": 99, "temp": 37}, "prescriptions": [{"medicineName": "Paracetamol", "dosage": "1-0-1", "duration": "3 days"}], "followUpDate": "2026-07-20"}` | **201 Created**<br>`{"message": "Consultation saved successfully", "consultationId": 1}` | Doctor JWT |
| **GET** | `/prescriptions` | Fetches recent prescriptions written by the doctor. | None | **200 OK**<br>`[{"id": 1, "patientName": "Jane Doe", "date": "2026-07-10"}]` | Doctor JWT |
| **GET** | `/ai-summary` | Generates AI symptom summary for an appointment. | `?appointmentId=12` | **200 OK**<br>`{"analysis": "Patient presents with..."}` | Doctor JWT |

## 4. Patient Portal APIs

*Base URL: `/api/patient`*

| Method | Endpoint | Description | Request Body | Expected Response | Auth |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **GET** | `/dashboard` | Fetches patient's upcoming appointments and notifications. | None | **200 OK**<br>`{"upcomingAppointment": {"id": 1, "doc_name": "Dr. Smith", "appointment_date": "2026-07-15", "appointment_time": "10:00"}, "notifications": 2}` | Patient JWT |
| **GET** | `/profile` | Fetches patient's personal and medical profile. | None | **200 OK**<br>`{"id": 1, "first_name": "Jane", "last_name": "Doe", "blood_group": "O+"}` | Patient JWT |
| **PUT** | `/profile` | Updates the patient's profile details. | `{"first_name": "Jane", "last_name": "Doe", "phone": "1234567890", "address": "123 Main St", "date_of_birth": "1990-01-01", "gender": "Female", "blood_group": "O+"}` | **200 OK**<br>`{"message": "Profile updated successfully"}` | Patient JWT |
| **GET** | `/doctors` | Lists available doctors for booking. | None | **200 OK**<br>`[{"id": 1, "name": "Dr. Smith", "specialty": "Cardiology", "fee": 500}]` | Patient JWT |
| **POST** | `/appointments` | Books a new appointment. | `{"doctorId": 1, "appointmentDate": "2026-07-20", "appointmentTime": "10:00", "symptoms": "Fever and cough", "tags": ["Fever", "Cough"]}` | **201 Created**<br>`{"message": "Appointment booked successfully", "appointmentId": 12}` | Patient JWT |
| **GET** | `/appointments` | Fetches all appointment history for the patient. | None | **200 OK**<br>`[{"id": 12, "doc_name": "Dr. Smith", "appointment_date": "2026-07-20", "status": "Scheduled"}]` | Patient JWT |
| **GET** | `/records` | Fetches medical records and test results. | None | **200 OK**<br>`[{"id": 1, "type": "Lab Result", "date": "2026-06-15"}]` | Patient JWT |
| **GET** | `/prescriptions` | Fetches patient's digital prescriptions. | None | **200 OK**<br>`[{"id": 1, "doc_name": "Dr. Smith", "medicines": [...]}]` | Patient JWT |
| **GET** | `/ai-summary` | Fetches AI health summary based on history. | None | **200 OK**<br>`{"summary": "..."}` | Patient JWT |
