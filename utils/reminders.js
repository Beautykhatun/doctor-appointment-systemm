const cron = require('node-cron');
const Appointment = require('../models/Appointment');
const { notify } = require('./notify');

// Every day at 08:00 server time: remind patients about tomorrow's appointments.
exports.startReminders = () => {
  cron.schedule('0 8 * * *', async () => {
    const d = new Date(); d.setDate(d.getDate() + 1);
    const tomorrow = d.toLocaleDateString('en-CA');
    const list = await Appointment.find({ date: tomorrow, status: { $in: ['pending', 'confirmed'] } })
      .populate('patient', 'name email').populate('doctor', 'name');
    for (const a of list) {
      await notify(a.patient, 'Appointment reminder',
        `Hi ${a.patient.name}, you have an appointment with ${a.doctor.name} tomorrow (${a.date}) at ${a.slot}.`);
    }
  });
};
