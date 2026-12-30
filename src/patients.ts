import type { Patient, Prisma } from '../generated/prisma/client.js';
import { prisma } from './lib/prisma.js';

export function createPatient(data: Prisma.PatientCreateInput): Promise<Patient> {
  return prisma.patient.create({ data });
}
export function getPatient(id: number) {
  return prisma.patient.findUnique({ where: { patientId: id }, include: { Appointments: true } });
}
export function searchPatients(query: string): Promise<Patient[]> {
  return prisma.patient.findMany({
    where: { OR: [
      { firstName: { contains: query, mode: 'insensitive' } },
      { lastName: { contains: query, mode: 'insensitive' } },
      { email: { contains: query, mode: 'insensitive' } },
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
