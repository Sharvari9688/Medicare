**System Design**

# Architecture
                +----------------------+
                |      Patient         |
                +----------+-----------+
                           |
                           |
                +----------v-----------+
                |    React Frontend    |
                +----------+-----------+
                           |
                    REST APIs (HTTPS)
                           |
                +----------v-----------+
                |  Node.js + Express   |
                +----------+-----------+
                           |
      ----------------------------------------------
      |                 |                  |
      |                 |                  |
+-----v-----+     +-----v------+     +-----v------+
|   MySQL   |     | Groq LLM   |     | Gmail SMTP |
| Railway   |     | AI Summary |     | Email API  |
+-----------+     +------------+     +------------+
                           |
                     Google Calendar
                           |
                  Calendar Appointment



Tech Stack
Frontend: React + Vite
Backend: Node.js + Express
Database: MySQL (Railway)
AI: Groq LLM
Authentication: JWT
Deployment: Vercel + Render + Railway
Calendar: Google Calendar API