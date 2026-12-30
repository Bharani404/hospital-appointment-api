import { strict as assert } from 'node:assert';
import { prisma } from './lib/prisma.js';
import { createPatient, getPatient, searchPatients, updatePatientPhone, deletePatient } from './patients.js';
import { createDoctor, getDoctor, listDoctorsBySpecialty, deleteDoctor } from './doctors.js';
import { bookAppointment, getAppointmentFull, getDoctorUpcomingAppointments, setAppointmentStatus, cancelAllPatientAppointments, deleteAppointment } from './appointments.js';

async function test() {
  const suffix = `${Date.now()}-${process.pid}`;
  const patient = await createPatient({ firstName: 'Test', lastName: 'Patient', email: `patient-${suffix}@example.com`, dateOfBirth: new Date('1994-03-10T00:00:00Z'), phone: '555-0301' });
  console.log(`createPatient: ${patient.patientId}`);
  const doctor = await createDoctor({ firstName: 'Test', lastName: 'Doctor', email: `doctor-${suffix}@example.com`, specialty: 'Neurology' });
  console.log(`createDoctor: ${doctor.doctorId}`);
  assert.equal((await getPatient(patient.patientId))?.patientId, patient.patientId);
  console.log('getPatient: found');
  const matches = await searchPatients(patient.email);
  assert(matches.some((p) => p.patientId === patient.patientId));
  console.log(`searchPatients: ${matches.length} match`);
  assert.equal((await updatePatientPhone(patient.patientId, '555-0302')).phone, '555-0302');
  console.log('updatePatientPhone: updated');
  assert.equal((await getDoctor(doctor.doctorId))?.doctorId, doctor.doctorId);
  console.log('getDoctor: found');
  const doctors = await listDoctorsBySpecialty('Neurology');
  assert(doctors.some((d) => d.doctorId === doctor.doctorId));
  console.log(`listDoctorsBySpecialty: ${doctors.length} match(es)`);
  const date = new Date(Date.now() + 86_400_000);
  const appointment = await bookAppointment(patient.patientId, doctor.doctorId, date, 'CRUD test');
  assert.equal(appointment.Patient.patientId, patient.patientId);
  assert.equal(appointment.Doctor.doctorId, doctor.doctorId);
  console.log(`bookAppointment: ${appointment.appointmentId} (patient and doctor included)`);
  assert.equal((await getAppointmentFull(appointment.appointmentId))?.appointmentId, appointment.appointmentId);
  console.log('getAppointmentFull: found');
  const upcoming = await getDoctorUpcomingAppointments(doctor.doctorId);
  assert(upcoming.some((a) => a.appointmentId === appointment.appointmentId));
  console.log(`getDoctorUpcomingAppointments: ${upcoming.length} upcoming`);
  assert.equal((await setAppointmentStatus(appointment.appointmentId, 'confirmed')).status, 'confirmed');
  console.log('setAppointmentStatus: confirmed');
  assert.equal((await cancelAllPatientAppointments(patient.patientId)).count, 1);
  console.log('cancelAllPatientAppointments: 1 cancelled');
  assert.equal((await getDoctorUpcomingAppointments(doctor.doctorId)).length, 0);
  assert.equal((await cancelAllPatientAppointments(patient.patientId)).count, 0);
  console.log('Cancelled appointments excluded from upcoming; repeat cancellation changes 0.');
  assert.equal((await deleteAppointment(appointment.appointmentId)).appointmentId, appointment.appointmentId);
  assert.equal(await getAppointmentFull(appointment.appointmentId), null);
  console.log('deleteAppointment: deleted');
  assert.equal((await deletePatient(patient.patientId)).patientId, patient.patientId);
  assert.equal(await getPatient(patient.patientId), null);
  console.log('deletePatient: deleted');
  assert.equal((await deleteDoctor(doctor.doctorId)).doctorId, doctor.doctorId);
  assert.equal(await getDoctor(doctor.doctorId), null);
  console.log('deleteDoctor: deleted');
  console.log('All CRUD tests passed.');
}
try {
  await test();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
