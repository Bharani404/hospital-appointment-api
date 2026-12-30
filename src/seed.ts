import { prisma } from './lib/prisma.js';

async function seed() {
  return prisma.$transaction(async (tx) => {
    const doctor = await tx.doctor.upsert({
      where: { email: 'maya.shah@example.com' }, update: {},
      create: { firstName: 'Maya', lastName: 'Shah', email: 'maya.shah@example.com', specialty: 'Cardiology', phone: '555-0101' },
    });
    const secondDoctor = await tx.doctor.upsert({
      where: { email: 'arun.mehta@example.com' }, update: {},
      create: { firstName: 'Arun', lastName: 'Mehta', email: 'arun.mehta@example.com', specialty: 'Dermatology', phone: '555-0102' },
    });
    const patient = await tx.patient.upsert({
      where: { email: 'riya.nair@example.com' }, update: {},
      create: { firstName: 'Riya', lastName: 'Nair', email: 'riya.nair@example.com', dateOfBirth: new Date('1995-05-12T00:00:00Z'), phone: '555-0201' },
    });
    const secondPatient = await tx.patient.upsert({
      where: { email: 'dev.patel@example.com' }, update: {},
      create: { firstName: 'Dev', lastName: 'Patel', email: 'dev.patel@example.com', dateOfBirth: new Date('1992-08-20T00:00:00Z'), phone: '555-0202' },
    });
    const appointments = [
      { patientId: patient.patientId, doctorId: doctor.doctorId, appointmentDate: new Date('2030-01-15T10:00:00Z') },
      { patientId: secondPatient.patientId, doctorId: secondDoctor.doctorId, appointmentDate: new Date('2030-01-16T11:00:00Z') },
    ];
    for (const appointment of appointments) {
      const existing = await tx.appointment.findFirst({ where: appointment });
      if (!existing) await tx.appointment.create({ data: { ...appointment, status: 'scheduled' } });
    }
    const appointmentCount = await tx.appointment.count({ where: { OR: appointments } });
    return { doctors: 2, patients: 2, appointments: appointmentCount };
  });
}

try {
  const result = await seed();
  console.log(`Seed complete: ${result.doctors} doctors, ${result.patients} patients, ${result.appointments} appointments.`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
