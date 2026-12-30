import type { Patient, Prisma } from '../generated/prisma/client.js';
import { prisma } from './lib/prisma.js';

export function createPatient(data: Prisma.PatientCreateInput): Promise<Patient> {
  return prisma.patient.create({ data });
}
export function getPatient(id: number) {
  return prisma.patient.findUnique({
    where: { patientId: id },
    include: { Appointments: { orderBy: { appointmentDate: 'asc' } } },
  });
}
export function searchPatients(query: string): Promise<Patient[]> {
  const term = query.trim();
  return prisma.patient.findMany({
    where: { OR: [
      { firstName: { contains: term, mode: 'insensitive' } },
      { lastName: { contains: term, mode: 'insensitive' } },
      { email: { contains: term, mode: 'insensitive' } },
    ] },
    orderBy: { patientId: 'asc' },
  });
}
export function updatePatientPhone(id: number, phone: string | null): Promise<Patient> {
  return prisma.patient.update({ where: { patientId: id }, data: { phone } });
}
export function deletePatient(id: number): Promise<Patient> {
  return prisma.patient.delete({ where: { patientId: id } });
}
