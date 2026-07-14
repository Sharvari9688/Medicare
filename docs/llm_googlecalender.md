🤖 LLM Integration
Purpose

The project uses the Groq LLM API to generate AI-powered healthcare summaries.

Pre-Visit Prompt
Analyze the patient's symptoms and provide:
- Urgency Level
- Chief Complaint
- Three questions for the doctor
- Suggested medical department

Symptoms:
{{symptoms}}
Post-Visit Prompt
Convert the doctor's clinical notes into simple, patient-friendly language.

Include:
- Diagnosis
- Medicines
- Dosage
- Follow-up instructions

Clinical Notes:
{{doctor_notes}}
📅 Google Calendar Integration
Purpose

Automatically creates a Google Calendar event when an appointment is confirmed.

Workflow
Patient Books Appointment
        ↓
Appointment Saved
        ↓
Google Calendar API
        ↓
Calendar Event Created
        ↓
Email Notification Sent