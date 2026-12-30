import type { Doctor, Prisma } from '../generated/prisma/client.js';
import { prisma } from './lib/prisma.js';

export function createDoctor(data: Prisma.DoctorCreateInput): Promise<Doctor> {
  return prisma.doctor.create({ data });
}
export function getDoctor(id: number) {
  return prisma.doctor.findUnique({
    where: { doctorId: id },
    include: { Appointments: { orderBy: { appointmentDate: 'asc' } } },
  });
}
export function listDoctorsBySpecialty(specialty: string): Promise<Doctor[]> {
  return prisma.doctor.findMany({
    where: { specialty: { equals: specialty.trim(), mode: 'insensitive' } },
    orderBy: [{ lastName: 'asc' }, { doctorId: 'asc' }],
  });
}
export function deleteDoctor(id: number): Promise<Doctor> {
  return prisma.doctor.delete({ where: { doctorId: id } });
}
