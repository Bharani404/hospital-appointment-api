import type { Patient, Prisma } from '../generated/prisma/client.js';
import { prisma } from './lib/prisma.js';

export function createPatient(data: Prisma.PatientCreateInput): Promise<Patient> {
  return prisma.patient.create({ data });
}
export async function getPatient(id: number) {
  const patient = await prisma.patient.findUnique({
    where: { id },
    include: { Appointments: { orderBy: { appointmentDate: 'asc' } } },
  });
  if (!patient) throw new Error(`Patient ${id} not found.`);
  return patient;
}
export function searchPatients(query: string): Promise<Patient[]> {
  const term = query.trim();
  return prisma.patient.findMany({
    where: { OR: [
      { firstName: { contains: term, mode: 'insensitive' } },
      { lastName: { contains: term, mode: 'insensitive' } },
      { email: { contains: term, mode: 'insensitive' } },
    ] },
    orderBy: { id: 'asc' },
  });
}
export function updatePatientPhone(id: number, phone: string | null): Promise<Patient> {
  return prisma.patient.update({ where: { id }, data: { phone } });
}
export function deletePatient(id: number): Promise<Patient> {
  return prisma.patient.delete({ where: { id } });
}
