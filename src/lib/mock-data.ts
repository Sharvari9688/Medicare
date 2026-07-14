export type Doctor = {
  id: string;
  name: string;
  specialty: string;
  qualification: string;
  experience: number;
  rating: number;
  reviews: number;
  fee: number;
  available: boolean;
  languages: string[];
  hours: string;
  bio: string;
  initials: string;
  color: string;
};

export const doctors: Doctor[] = [
  { id: "d1", name: "Dr. Ananya Sharma", specialty: "Cardiologist", qualification: "MBBS, MD (Cardiology)", experience: 12, rating: 4.9, reviews: 342, fee: 800, available: true, languages: ["English", "Hindi"], hours: "Mon–Sat, 10:00–18:00", bio: "Interventional cardiologist with a focus on preventive heart care and echocardiography.", initials: "AS", color: "bg-primary/10 text-primary" },
  { id: "d2", name: "Dr. Rohan Mehta", specialty: "Dermatologist", qualification: "MBBS, MD (Dermatology)", experience: 9, rating: 4.8, reviews: 218, fee: 600, available: true, languages: ["English", "Hindi", "Marathi"], hours: "Mon–Fri, 11:00–19:00", bio: "Cosmetic and clinical dermatology expert specializing in acne, pigmentation and laser therapy.", initials: "RM", color: "bg-teal/10 text-teal" },
  { id: "d3", name: "Dr. Priya Nair", specialty: "Pediatrician", qualification: "MBBS, DCH, DNB", experience: 15, rating: 4.9, reviews: 512, fee: 700, available: false, languages: ["English", "Malayalam", "Tamil"], hours: "Mon–Sat, 09:00–15:00", bio: "Newborn and child specialist. Warm, patient-friendly consultations for the whole family.", initials: "PN", color: "bg-success/10 text-success" },
  { id: "d4", name: "Dr. Kabir Khan", specialty: "Orthopedic Surgeon", qualification: "MBBS, MS (Ortho)", experience: 18, rating: 4.7, reviews: 289, fee: 1000, available: true, languages: ["English", "Hindi", "Urdu"], hours: "Tue–Sat, 12:00–20:00", bio: "Joint replacement and sports injury specialist with 18+ years of clinical practice.", initials: "KK", color: "bg-warning/15 text-warning-foreground" },
  { id: "d5", name: "Dr. Meera Iyer", specialty: "Neurologist", qualification: "MBBS, DM (Neurology)", experience: 14, rating: 4.9, reviews: 401, fee: 1200, available: true, languages: ["English", "Tamil"], hours: "Mon–Fri, 10:00–17:00", bio: "Migraine, epilepsy and stroke specialist. Committed to evidence-based neurological care.", initials: "MI", color: "bg-ai/10 text-ai" },
  { id: "d6", name: "Dr. Arjun Verma", specialty: "General Physician", qualification: "MBBS, MD (Medicine)", experience: 8, rating: 4.6, reviews: 176, fee: 500, available: true, languages: ["English", "Hindi"], hours: "Mon–Sun, 08:00–22:00", bio: "Primary care physician handling everyday illnesses, chronic disease and wellness checks.", initials: "AV", color: "bg-primary/10 text-primary" },
];

export const specialties = [
  { name: "Cardiology", icon: "Heart", count: 24 },
  { name: "Dermatology", icon: "Sparkles", count: 18 },
  { name: "Pediatrics", icon: "Baby", count: 31 },
  { name: "Orthopedics", icon: "Bone", count: 22 },
  { name: "Neurology", icon: "Brain", count: 14 },
  { name: "General Medicine", icon: "Stethoscope", count: 45 },
  { name: "Dentistry", icon: "Smile", count: 27 },
  { name: "Ophthalmology", icon: "Eye", count: 12 },
];

export const upcomingAppointment = {
  doctor: doctors[0],
  date: "Thu, 09 Jul 2026",
  time: "11:30 AM",
  status: "confirmed",
  mode: "In-clinic",
};

export const appointmentHistory = [
  { id: "a1", patient: "Rahul Kapoor", doctor: "Dr. Ananya Sharma", specialty: "Cardiologist", date: "12 Jun 2026", time: "10:30", status: "completed", fee: 800 },
  { id: "a2", patient: "Sneha Rao", doctor: "Dr. Rohan Mehta", specialty: "Dermatologist", date: "28 May 2026", time: "16:00", status: "completed", fee: 600 },
  { id: "a3", patient: "Priya Deshmukh", doctor: "Dr. Priya Nair", specialty: "Pediatrician", date: "04 May 2026", time: "09:30", status: "cancelled", fee: 700 },
  { id: "a4", patient: "Vikram Bose", doctor: "Dr. Arjun Verma", specialty: "General Physician", date: "18 Apr 2026", time: "18:15", status: "completed", fee: 500 },
  { id: "a5", patient: "Manav Shah", doctor: "Dr. Kabir Khan", specialty: "Orthopedic Surgeon", date: "12 Jul 2026", time: "14:00", status: "upcoming", fee: 1000 },
];

export const medications = [
  { id: "m1", name: "Atorvastatin 10mg", dosage: "1 tablet", morning: true, afternoon: false, night: true, duration: "30 days", instructions: "After meals" },
  { id: "m2", name: "Amlodipine 5mg", dosage: "1 tablet", morning: true, afternoon: false, night: false, duration: "Ongoing", instructions: "Before breakfast" },
  { id: "m3", name: "Metformin 500mg", dosage: "1 tablet", morning: true, afternoon: true, night: true, duration: "90 days", instructions: "With meals" },
  { id: "m4", name: "Vitamin D3", dosage: "1 sachet", morning: false, afternoon: false, night: true, duration: "8 weeks", instructions: "Once a week" },
];

export const notifications = [
  { id: "n1", type: "confirmed", title: "Appointment Confirmed", desc: "Dr. Ananya Sharma · Thu 09 Jul, 11:30 AM", time: "2h ago", unread: true },
  { id: "n2", type: "reminder", title: "Medication Reminder", desc: "Time to take Atorvastatin 10mg", time: "5h ago", unread: true },
  { id: "n3", type: "ai", title: "AI Visit Summary Ready", desc: "Your visit summary for 12 Jun is ready", time: "1d ago", unread: true },
  { id: "n4", type: "cancelled", title: "Appointment Cancelled", desc: "Dr. Priya Nair rescheduled to next week", time: "3d ago", unread: false },
  { id: "n5", type: "reminder", title: "Follow-up Due", desc: "Follow-up with Dr. Kabir Khan in 3 days", time: "4d ago", unread: false },
];

export const doctorTodayAppointments = [
  { id: "t1", patient: "Rahul Kapoor", age: 42, time: "09:30", complaint: "Chest tightness on exertion", status: "in-progress", urgency: "high" },
  { id: "t2", patient: "Sneha Rao", age: 34, time: "10:15", complaint: "Palpitations, dizziness", status: "waiting", urgency: "medium" },
  { id: "t3", patient: "Vikram Bose", age: 58, time: "11:00", complaint: "Follow-up · hypertension", status: "waiting", urgency: "low" },
  { id: "t4", patient: "Aisha Khan", age: 29, time: "11:45", complaint: "Routine check-up", status: "waiting", urgency: "low" },
  { id: "t5", patient: "Manav Shah", age: 51, time: "12:30", complaint: "Shortness of breath", status: "waiting", urgency: "high" },
  { id: "t6", patient: "Nisha Gupta", age: 45, time: "14:00", complaint: "Cholesterol review", status: "waiting", urgency: "low" },
];

export const chartAppointments = [
  { day: "Mon", count: 24 }, { day: "Tue", count: 32 }, { day: "Wed", count: 28 },
  { day: "Thu", count: 41 }, { day: "Fri", count: 38 }, { day: "Sat", count: 45 }, { day: "Sun", count: 18 },
];

export const chartRevenue = [
  { month: "Jan", value: 42000 }, { month: "Feb", value: 51000 }, { month: "Mar", value: 47000 },
  { month: "Apr", value: 58000 }, { month: "May", value: 64000 }, { month: "Jun", value: 71000 }, { month: "Jul", value: 78000 },
];

export const patientsList = [
  { id: "p1", name: "Rahul Kapoor", age: 42, gender: "M", lastVisit: "12 Jun 2026", condition: "Hypertension" },
  { id: "p2", name: "Sneha Rao", age: 34, gender: "F", lastVisit: "28 May 2026", condition: "Arrhythmia" },
  { id: "p3", name: "Vikram Bose", age: 58, gender: "M", lastVisit: "18 Apr 2026", condition: "Diabetes T2" },
  { id: "p4", name: "Aisha Khan", age: 29, gender: "F", lastVisit: "04 May 2026", condition: "Routine" },
  { id: "p5", name: "Manav Shah", age: 51, gender: "M", lastVisit: "22 Jun 2026", condition: "Coronary Artery Disease" },
];

export const testimonials = [
  { name: "Priya Deshmukh", role: "Patient", text: "Booking appointments has never been this smooth. The AI visit summary helped me actually understand my prescription.", initials: "PD" },
  { name: "Rakesh Menon", role: "Patient", text: "I love the medication reminders. My father hasn't missed a single dose since we started using MediCare.", initials: "RM" },
  { name: "Dr. Anjali Rao", role: "Cardiologist", text: "The AI symptom summary saves me so much time before consultations. My workflow feels ten years newer.", initials: "AR" },
];

export const faqs = [
  { q: "Is my medical data secure?", a: "Yes. All records are end-to-end encrypted and comply with HIPAA and India's DPDP Act." },
  { q: "Can I get a follow-up reminder automatically?", a: "Absolutely. Every visit generates smart reminders for medications and follow-ups, delivered via email and push." },
  { q: "How does the AI visit summary work?", a: "After each consultation, our AI translates clinical notes into a patient-friendly summary with medication and lifestyle guidance." },
  { q: "Do you support online consultations?", a: "Yes. Many of our doctors offer secure video consultations directly through the platform." },
];
