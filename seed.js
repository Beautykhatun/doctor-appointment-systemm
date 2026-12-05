// Run once: npm run seed   (wipes the database and adds demo data)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Specialization = require('./models/Specialization');
const Appointment = require('./models/Appointment');
const Payment = require('./models/Payment');
const Review = require('./models/Review');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User, Doctor, Specialization, Appointment, Payment, Review].map((m) => m.deleteMany({})));
  await Appointment.syncIndexes();

  await User.create({ name: 'Clinic Admin', email: 'admin@careslot.com', password: 'Admin@123', role: 'admin' });
  await User.create({ name: 'Demo Patient', email: 'patient@careslot.com', password: 'Patient@123', phone: '9000000000', role: 'patient' });

  const specs = await Specialization.insertMany([
    { name: 'General Physician', description: 'Everyday illness and preventive care' },
    { name: 'Cardiologist', description: 'Heart and blood vessels' },
    { name: 'Dermatologist', description: 'Skin, hair and nails' },
    { name: 'Pediatrician', description: 'Children and adolescents' },
    { name: 'Orthopedic', description: 'Bones, joints and muscles' }
  ]);
  const S = Object.fromEntries(specs.map((s) => [s.name, s._id]));

  const docs = [
    ['Dr. Anirban Sen', 'General Physician', 'MBBS, MD (Medicine)', 12, 500, 'Kolkata', 'Salt Lake Care Clinic', [1, 2, 3, 4, 5]],
    ['Dr. Priya Mukherjee', 'Cardiologist', 'MBBS, DM (Cardiology)', 15, 1200, 'Kolkata', 'Heartline Hospital', [1, 3, 5]],
    ['Dr. Rahul Das', 'Dermatologist', 'MBBS, MD (Dermatology)', 8, 800, 'Howrah', 'Glow Skin Centre', [2, 4, 6]],
    ['Dr. Sneha Roy', 'Pediatrician', 'MBBS, DCH', 10, 600, 'Kolkata', 'Little Steps Clinic', [1, 2, 3, 4, 5, 6]],
    ['Dr. Imran Khan', 'Orthopedic', 'MBBS, MS (Ortho)', 18, 1000, 'Tamluk', 'Bone & Joint Care', [1, 2, 4, 5]],
    ['Dr. Meera Basu', 'General Physician', 'MBBS, DNB', 6, 400, 'Tamluk', 'Tamluk Family Clinic', [1, 2, 3, 4, 5, 6]]
  ];
  for (const [i, [name, spec, quals, exp, fee, city, clinic, days]] of docs.entries()) {
    const u = await User.create({ name, email: `doctor${i + 1}@careslot.com`, password: 'Doctor@123', role: 'doctor', phone: '98300000' + (10 + i) });
    await Doctor.create({
      user: u._id, name, specialization: S[spec], qualifications: quals, experience: exp, fee,
      bio: `${name} has ${exp} years of experience in ${spec.toLowerCase()} care.`,
      clinic: { name: clinic, city, address: `12 Main Road, ${city}`, phone: '033-4000-' + (1000 + i), email: `${clinic.split(' ')[0].toLowerCase()}@clinic.com` },
      workingDays: days
    });
  }
  console.log('Seeded.\nAdmin:   admin@careslot.com / Admin@123\nPatient: patient@careslot.com / Patient@123\nDoctors: doctor1@careslot.com ... doctor6@careslot.com / Doctor@123');
  process.exit(0);
})();
