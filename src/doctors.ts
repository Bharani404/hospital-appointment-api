import { Prisma, type Doctor } from '../generated/prisma/client.js';
import { prisma } from './lib/prisma.js';

export function createDoctor(data: Prisma.DoctorCreateInput): Promise<Doctor> {
  return prisma.doctor.create({ data });
}
export function getDoctor(id: number) {
  return prisma.doctor.findUnique({
    where: { id },
    include: { Appointments: { orderBy: { appointmentDate: 'asc' } } },
  });
}
export function listDoctorsBySpecialty(specialty: string): Promise<Doctor[]> {
  return prisma.doctor.findMany({
    where: { specialty: { equals: specialty.trim(), mode: 'insensitive' } },
    orderBy: [{ lastName: 'asc' }, { id: 'asc' }],
  });
}
export async function deleteDoctor(id: number): Promise<Doctor> {
  try {
    return await prisma.doctor.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
      throw new Error('Cannot delete a doctor who still has appointments.', { cause: error });
    }
    throw error;
  }
}
