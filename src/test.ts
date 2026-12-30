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
    patientId = patient.id;
    console.log(`createPatient: ${patientId}`);
    const doctor = await createDoctor({
      firstName: 'Test', lastName: 'Doctor', email: `doctor-${suffix}@example.com`, specialty: 'Neurology',
    });
    doctorId = doctor.id;
    console.log(`createDoctor: ${doctorId}`);

    assert.equal((await getPatient(patientId)).id, patientId);
    console.log('getPatient: found');
    const matches = await searchPatients(`  ${patient.email.toUpperCase()}  `);
    assert(matches.some((p) => p.id === patientId));
    console.log(`searchPatients: ${matches.length} match`);
    assert.equal((await updatePatientPhone(patientId, '555-0302')).phone, '555-0302');
    console.log('updatePatientPhone: updated');
    assert.equal((await getDoctor(doctorId))?.id, doctorId);
    console.log('getDoctor: found');
    const doctors = await listDoctorsBySpecialty('  neurology  ');
    assert(doctors.some((d) => d.id === doctorId));
    console.log(`listDoctorsBySpecialty: ${doctors.length} match(es)`);

    assert.throws(() => bookAppointment(patient.id, doctor.id, new Date('invalid')));
    const date = new Date(Date.now() + 86_400_000);
    const appointment = await bookAppointment(patientId, doctorId, date, 'CRUD test');
    assert.equal(appointment.Patient.id, patientId);
    assert.equal(appointment.Doctor.id, doctorId);
    console.log(`bookAppointment: ${appointment.id} (patient and doctor included)`);
    const full = await getAppointmentFull(appointment.id);
    assert.equal(full?.Patient.id, patientId);
    assert.equal(full?.Doctor.id, doctorId);
    console.log('getAppointmentFull: found with relations');

    const upcoming = await getDoctorUpcomingAppointments(doctorId);
    assert(upcoming.some((a) => a.id === appointment.id));
    console.log(`getDoctorUpcomingAppointments: ${upcoming.length} upcoming`);
    await assert.rejects(() => deleteDoctor(doctor.id), /Cannot delete a doctor who still has appointments/);
    console.log('deleteDoctor with appointments: refused');
    assert.equal((await setAppointmentStatus(appointment.id, 'completed')).status, 'completed');
    console.log('setAppointmentStatus: completed');
    const scheduled = await bookAppointment(patientId, doctorId, new Date(date.getTime() + 86_400_000));
    assert.equal((await cancelAllPatientAppointments(patientId)).count, 1);
    assert.equal((await cancelAllPatientAppointments(patientId)).count, 0);
    assert.equal((await getDoctorUpcomingAppointments(doctorId)).length, 0);
    console.log('cancelAllPatientAppointments: 1 cancelled, repeat changes 0');

    assert.equal((await deleteAppointment(appointment.id)).id, appointment.id);
    assert.equal(await getAppointmentFull(appointment.id), null);
    await deleteAppointment(scheduled.id);
    console.log('deleteAppointment: deleted');
    const cascading = await bookAppointment(patientId, doctorId, new Date(date.getTime() + 2 * 86_400_000));
    assert.equal((await deletePatient(patientId)).id, patientId);
    assert.equal(await getAppointmentFull(cascading.id), null);
    await assert.rejects(() => getPatient(patient.id), /not found/);
    patientId = undefined;
    console.log('deletePatient: deleted with linked appointment');
    assert.equal((await deleteDoctor(doctorId)).id, doctorId);
    assert.equal(await getDoctor(doctorId), null);
    doctorId = undefined;
    console.log('deleteDoctor: deleted');
    console.log('All CRUD tests passed.');
  } finally {
    // Only remove the records created by this test if a check failed.
    if (patientId !== undefined) await prisma.patient.deleteMany({ where: { id: patientId } });
    if (doctorId !== undefined) await prisma.doctor.deleteMany({ where: { id: doctorId } });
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
