# 🏥 MediCare Health Cloud

> A comprehensive, AI-powered healthcare appointment booking and management platform designed to streamline operations for patients, doctors, and administrators.

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19.0.0-blue.svg)
![Node.js](https://img.shields.io/badge/Node.js-Express-green.svg)
![MySQL](https://img.shields.io/badge/MySQL-8.0-orange.svg)

---

## 📖 Project Description

MediCare Health Cloud is a modern, responsive full-stack web application tailored for the healthcare industry. It bridges the gap between patients and medical professionals by providing a seamless, robust, and intuitive platform for booking appointments, managing medical records, generating AI-powered visit summaries, and handling digital prescriptions.

The system is divided into three dedicated portals:
1.  **Patient Portal**: For booking appointments, tracking medical history, and accessing prescriptions.
2.  **Doctor Portal**: For managing daily schedules, writing consultation notes, and prescribing medication.
3.  **Admin Portal**: For platform administration, doctor onboarding, and leave management.

---

## ✨ Features

### 🧑‍⚕️ For Patients
- **Instant Booking**: Easily search for doctors and book appointments based on real-time availability.
- **AI Visit Summaries**: Get AI-generated, patient-friendly summaries of medical diagnoses and follow-up steps.
- **Digital Prescriptions**: Access and track prescribed medications directly from the dashboard.
- **Secure Profiles**: Manage personal details, health metrics, and contact information.

### 🩺 For Doctors
- **Daily Dashboard**: View and manage upcoming appointments for the day.
- **AI Symptom Analysis**: Review AI-generated pre-consultation summaries based on patient-reported symptoms.
- **Consultation Notes**: Record clinical notes, vitals, primary/secondary diagnoses, and write prescriptions.
- **Leave Management**: Apply for leaves, which automatically updates booking availability.

### 🛡️ For Administrators
- **Staff Management**: Register and manage doctor profiles and specialties.
- **Patient Oversight**: View patient records and platform activity.
- **Leave Approvals**: Approve or reject doctor leave requests.
- **System Dashboard**: Monitor overall appointments and platform health.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19, TanStack Router (TanStack Start)
- **Styling**: Tailwind CSS v4, Radix UI Primitives (Shadcn UI inspired)
- **Icons**: Lucide React
- **Data Fetching**: Fetch API & TanStack Query (via custom hooks)
- **Build Tool**: Vite

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL (using `mysql2` driver)
- **Authentication**: JSON Web Tokens (JWT), `bcryptjs`
- **AI Integration**: Groq SDK (Llama 3 70B for Summaries)
- **Email Service**: Nodemailer

---

## 📁 Folder Structure

```
medicare-health-cloud/
├── backend/                  # Node.js Express Backend
│   ├── config/               # Database and server configurations
│   ├── controllers/          # Request handlers (Auth, Admin, Doctor, Patient)
│   ├── middleware/           # JWT and Error handling middleware
│   ├── routes/               # Express API routes
│   ├── app.js                # Express App Setup
│   └── server.js             # Server Entry Point
├── database/                 # Database Schemas and Dumps
│   └── medicare_db.sql       # MySQL Schema & Initial Data
├── src/                      # React Frontend Source
│   ├── components/           # Reusable UI components & App Shell
│   │   └── ui/               # Radix UI / Shadcn UI components
│   ├── hooks/                # Custom React hooks
│   ├── lib/                  # Utilities, API fetchers, and Auth helpers
│   ├── routes/               # TanStack Router page components
│   └── styles.css            # Global Tailwind CSS
├── public/                   # Static assets
└── package.json              # Frontend dependencies and scripts
```

---

## 🚀 Installation Steps

Follow these steps to get the project running locally on your machine.

### Prerequisites
- Node.js (v18 or higher recommended)
- MySQL Server (v8.0+)
- A [Groq](https://groq.com/) API Key for AI features

### 1. Clone the repository
```bash
git clone https://github.com/Sharvari9688/Medicare.git
cd Medicare
```

### 2. Setup the Backend
```bash
cd backend
npm install
```

### 3. Setup the Frontend
Open a new terminal window/tab:
```bash
# From the root directory
npm install
```

---

## 🔐 Environment Variables

Create a `.env` file in the `backend/` directory and add the following variables:

```env
PORT=5000

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=medicare_db

# Authentication
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Email Configuration (Nodemailer) - Optional for core functionality
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# LLM Configuration (Groq for AI Summaries)
LLM_API_KEY=YOUR_GROQ_API_KEY
```

---

## 🗄️ Database Setup

1. Open your MySQL Client (e.g., MySQL Workbench, DBeaver, or terminal).
2. Create the database:
   ```sql
   CREATE DATABASE medicare_db;
   ```
3. Import the provided schema:
   - Navigate to the `database/` folder in the project.
   - Run the SQL script `medicare_db.sql` to create all tables (Users, Patients, Doctors, Appointments, Consultations, etc.).
   
   *Via Terminal:*
   ```bash
   mysql -u root -p medicare_db < database/medicare_db.sql
   ```

---

## 🏃‍♂️ Running the Application

1. **Start the Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   *The backend will run on `http://localhost:5000`*

2. **Start the Frontend Development Server**
   ```bash
   # From the root directory
   npm run dev
   ```
   *The frontend will run on `http://localhost:5173` (or port provided by Vite)*

---

## 📸 Screenshots

*(Replace these placeholder links with actual screenshots of your application)*

| Patient Dashboard | Doctor Appointments |
| :---: | :---: |
| ![Patient Dashboard](https://via.placeholder.com/600x350.png?text=Patient+Dashboard+Screenshot) | ![Doctor Appointments](https://via.placeholder.com/600x350.png?text=Doctor+Appointments+Screenshot) |

| AI Visit Summary | Admin Doctor Management |
| :---: | :---: |
| ![AI Visit Summary](https://via.placeholder.com/600x350.png?text=AI+Visit+Summary+Screenshot) | ![Admin Dashboard](https://via.placeholder.com/600x350.png?text=Admin+Dashboard+Screenshot) |

---

## 🔮 Future Scope

- **Video Consultations**: Integrate WebRTC or Zoom API for telehealth virtual appointments.
- **Payment Gateway Integration**: Add Stripe or Razorpay for seamless appointment fee processing.
- **Mobile Application**: Build a React Native app for patients to track health metrics on the go.
- **Lab Integrations**: Direct integration with pathology labs to fetch test results directly into patient profiles.

---

## 👨‍💻 Author

**Sharvari**
- LinkedIn: [Your LinkedIn Profile](https://linkedin.com/in/yourprofile)
- GitHub: [Sharvari9688](https://github.com/Sharvari9688)

---
*If you like this project, please give it a ⭐!*
