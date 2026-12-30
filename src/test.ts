import { strict as assert } from 'node:assert';
import { prisma } from './lib/prisma.js';
import { createPatient, getPatient, searchPatients, updatePatientPhone, deletePatient } from './patients.js';
import { createDoctor, getDoctor, listDoctorsBySpecialty, deleteDoctor } from './doctors.js';
import {
  bookAppointment, getAppointmentFull, getDoctorUpcomingAppointments,
  setAppointmentStatus, cancelAllPatientAppointments, deleteAppointment,
} from './appointments.js';

async function test() {
  const suffix = `${Date.now()}-${process.pid}`;
  let patientId: number | undefined;
  let doctorId: number | undefined;
  try {
    const patient = await createPatient({
      firstName: 'Test', lastName: 'Patient', email: `patient-${suffix}@example.com`,
      dateOfBirth: new Date('1994-03-10T00:00:00Z'), phone: '555-0301',
    });
    patientId = patient.patientId;
    console.log(`createPatient: ${patientId}`);
    const doctor = await createDoctor({
      firstName: 'Test', lastName: 'Doctor', email: `doctor-${suffix}@example.com`, specialty: 'Neurology',
    });
    doctorId = doctor.doctorId;
    console.log(`createDoctor: ${doctorId}`);

    assert.equal((await getPatient(patientId))?.patientId, patientId);
    console.log('getPatient: found');
    const matches = await searchPatients(`  ${patient.email.toUpperCase()}  `);
    assert(matches.some((p) => p.patientId === patientId));
    console.log(`searchPatients: ${matches.length} match`);
    assert.equal((await updatePatientPhone(patientId, '555-0302')).phone, '555-0302');
    console.log('updatePatientPhone: updated');
    assert.equal((await getDoctor(doctorId))?.doctorId, doctorId);
    console.log('getDoctor: found');
    const doctors = await listDoctorsBySpecialty('  neurology  ');
    assert(doctors.some((d) => d.doctorId === doctorId));
    console.log(`listDoctorsBySpecialty: ${doctors.length} match(es)`);

    assert.throws(() => bookAppointment(patient.patientId, doctor.doctorId, new Date('invalid')));
    const date = new Date(Date.now() + 86_400_000);
    const appointment = await bookAppointment(patientId, doctorId, date, 'CRUD test');
    assert.equal(appointment.Patient.patientId, patientId);
    assert.equal(appointment.Doctor.doctorId, doctorId);
    console.log(`bookAppointment: ${appointment.appointmentId} (patient and doctor included)`);
    const full = await getAppointmentFull(appointment.appointmentId);
    assert.equal(full?.Patient.patientId, patientId);
    assert.equal(full?.Doctor.doctorId, doctorId);
    console.log('getAppointmentFull: found with relations');

    const upcoming = await getDoctorUpcomingAppointments(doctorId);
    assert(upcoming.some((a) => a.appointmentId === appointment.appointmentId));
    console.log(`getDoctorUpcomingAppointments: ${upcoming.length} upcoming`);
    assert.equal((await setAppointmentStatus(appointment.appointmentId, 'confirmed')).status, 'confirmed');
    console.log('setAppointmentStatus: confirmed');
    assert.equal((await cancelAllPatientAppointments(patientId)).count, 1);
    assert.equal((await cancelAllPatientAppointments(patientId)).count, 0);
    assert.equal((await getDoctorUpcomingAppointments(doctorId)).length, 0);
    console.log('cancelAllPatientAppointments: 1 cancelled, repeat changes 0');

    assert.equal((await deleteAppointment(appointment.appointmentId)).appointmentId, appointment.appointmentId);
    assert.equal(await getAppointmentFull(appointment.appointmentId), null);
    console.log('deleteAppointment: deleted');
    assert.equal((await deletePatient(patientId)).patientId, patientId);
    assert.equal(await getPatient(patientId), null);
    patientId = undefined;
    console.log('deletePatient: deleted');
    assert.equal((await deleteDoctor(doctorId)).doctorId, doctorId);
    assert.equal(await getDoctor(doctorId), null);
    doctorId = undefined;
    console.log('deleteDoctor: deleted');
    console.log('All CRUD tests passed.');
  } finally {
    // Only remove the records created by this test if a check failed.
    if (patientId !== undefined) await prisma.patient.deleteMany({ where: { patientId } });
    if (doctorId !== undefined) await prisma.doctor.deleteMany({ where: { doctorId } });
  }
}

try {
  await test();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
