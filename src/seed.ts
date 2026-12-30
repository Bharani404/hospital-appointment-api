import { prisma } from './lib/prisma.js';

async function seed() {
  const doctor = await prisma.doctor.upsert({
    where: { email: 'maya.shah@example.com' }, update: {},
    create: { firstName: 'Maya', lastName: 'Shah', email: 'maya.shah@example.com', specialty: 'Cardiology', phone: '555-0101' },
  });
  const secondDoctor = await prisma.doctor.upsert({
    where: { email: 'arun.mehta@example.com' }, update: {},
    create: { firstName: 'Arun', lastName: 'Mehta', email: 'arun.mehta@example.com', specialty: 'Dermatology', phone: '555-0102' },
  });
  const patient = await prisma.patient.upsert({
    where: { email: 'riya.nair@example.com' }, update: {},
    create: { firstName: 'Riya', lastName: 'Nair', email: 'riya.nair@example.com', dateOfBirth: new Date('1995-05-12T00:00:00Z'), phone: '555-0201' },
  });
  const secondPatient = await prisma.patient.upsert({
    where: { email: 'dev.patel@example.com' }, update: {},
    create: { firstName: 'Dev', lastName: 'Patel', email: 'dev.patel@example.com', dateOfBirth: new Date('1992-08-20T00:00:00Z'), phone: '555-0202' },
  });
  for (const [patientId, doctorId, date] of [
    [patient.patientId, doctor.doctorId, new Date('2030-01-15T10:00:00Z')],
    [secondPatient.patientId, secondDoctor.doctorId, new Date('2030-01-16T11:00:00Z')],
  ] as const) {
    const existing = await prisma.appointment.findFirst({ where: { patientId, doctorId, appointmentDate: date } });
    if (!existing) await prisma.appointment.create({ data: { patientId, doctorId, appointmentDate: date, status: 'scheduled' } });
  }
  console.log('Seed complete: 2 doctors, 2 patients, 2 appointments.');
}
try {
  await seed();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
