
# CareSlot: Doctor Appointment & Management System

A full-stack MERN app where patients find doctors and book appointments, doctors manage their day and write prescriptions, and admins manage the whole system.

## Features

**Patient**
- Register, log in, and manage profile and medical history
- Search doctors by name, specialization, city or hospital, fee and date
- Book, reschedule and cancel appointments from live available time slots
- Pay online or at the clinic, and print receipts
- Rate doctors after a completed visit, and save favourite doctors

**Doctor**
- View today's and upcoming appointments
- See patient details, add consultation notes and write prescriptions
- Manage working days, hours and days off
- View earnings

**Admin**
- Add, edit and delete doctors, and mark them on leave
- Manage appointments, patients and specializations
- Dashboard with reports on appointments and revenue

**System**
- JWT authentication with role-based access (patient, doctor, admin)
- Double-booking protection at database level
- Email notifications and a daily appointment reminder

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React, Vite, React Router, Axios |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcrypt |
| Other | Nodemailer, node-cron |

## Screenshots

![Find doctors](screenshots/find-doctors.png)
![Booking](screenshots/booking.png)
![Admin dashboard](screenshots/admin-dashboard.png)

## Getting Started

### Prerequisites
- Node.js 18 or higher
- MongoDB (local) or a MongoDB Atlas connection string

### 1. Clone the repository
```bash
git clone https://github.com/beauty-kha/doctor-appointment-system.git
cd doctor-appointment-system
```

### 2. Set up the server
```bash
cd server
cp .env.example .env
npm install
npm run seed
npm run dev
```
Open `.env` and set `MONGO_URI` and `JWT_SECRET`. The API runs on http://localhost:5000.

### 3. Set up the client
In a new terminal:
```bash
cd client
npm install
npm run dev
```
The app runs on http://localhost:5173.

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@careslot.com | Admin@123 |
| Patient | patient@careslot.com | Patient@123 |
| Doctor | doctor1@careslot.com | Doctor@123 |

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | API port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `CLIENT_URL` | Frontend URL for CORS |
| `SMTP_*` | Optional email settings |

## Project Structure

```
server/
  config/       database connection
  middleware/   auth and role checks
  models/       User, Doctor, Appointment, Payment, Review, Specialization
  routes/       API endpoints per module
  utils/        slot generation, notifications, reminders
client/src/
  pages/        patient screens
  admin/        admin screens
  doctor/       doctor screens
```

## API Overview

| Route | Purpose |
|-------|---------|
| `/api/auth` | Register, login, profile |
| `/api/doctors` | Search, details, slots, reviews, favourites |
| `/api/appointments` | Book, reschedule, cancel, status |
| `/api/payments` | Pay, history, invoice |
| `/api/doctor` | Doctor panel |
| `/api/admin` | Admin management and reports |

## Future Improvements
- Real payment gateway (Razorpay or Stripe)
- Video consultation link for online visits
- SMS notifications

## Author

**Beauty Khatun**
MCA Student, Brainware University
GitHub: [YOUR-USERNAME](https://github.com/YOUR-USERNAME)

## License
This project is for educational purposes.