const Appointment = require('../models/Appointment');

const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const fmt = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

// Returns the free "HH:mm" slots for a doctor on a "YYYY-MM-DD" date.
exports.getSlots = async (doctor, date, ignoreAppointmentId) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || doctor.status !== 'active') return [];
  const today = new Date().toLocaleDateString('en-CA');
  if (date < today) return [];
  const day = new Date(date + 'T00:00:00').getDay();
  if (!doctor.workingDays.includes(day) || doctor.unavailableDates.includes(date)) return [];

  const filter = { doctor: doctor._id, date, status: { $ne: 'cancelled' } };
  if (ignoreAppointmentId) filter._id = { $ne: ignoreAppointmentId };
  const booked = new Set(await Appointment.find(filter).distinct('slot'));

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const slots = [];
  for (let m = toMin(doctor.startTime); m + doctor.slotDuration <= toMin(doctor.endTime); m += doctor.slotDuration) {
    if (date === today && m <= nowMin) continue;
    if (!booked.has(fmt(m))) slots.push(fmt(m));
  }
  return slots;
};
