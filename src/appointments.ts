import type { Appointment } from '../generated/prisma/client.js';
import { prisma } from './lib/prisma.js';

export type AppointmentStatus = 'scheduled' | 'confirmed' | 'cancelled' | 'completed';
export function bookAppointment(patientId: number, doctorId: number, appointmentDate: Date, notes: string | null = null) {
  if (Number.isNaN(appointmentDate.getTime())) throw new Error('Invalid appointment date');
  return prisma.appointment.create({
    data: {
      Patient: { connect: { patientId } },
      Doctor: { connect: { doctorId } },
      appointmentDate, notes, status: 'scheduled',
    },
    include: { Patient: true, Doctor: true },
  });
}
export function getAppointmentFull(id: number) {
  return prisma.appointment.findUnique({
    where: { appointmentId: id }, include: { Patient: true, Doctor: true },
  });
}
export function getDoctorUpcomingAppointments(doctorId: number, from: Date = new Date()) {
  return prisma.appointment.findMany({
    where: { doctorId, appointmentDate: { gte: from }, status: { in: ['scheduled', 'confirmed'] } },
    include: { Patient: true, Doctor: true }, orderBy: [{ appointmentDate: 'asc' }, { appointmentId: 'asc' }],
  });
}
export function setAppointmentStatus(id: number, status: AppointmentStatus): Promise<Appointment> {
  return prisma.appointment.update({ where: { appointmentId: id }, data: { status } });
}
export function cancelAllPatientAppointments(patientId: number) {
  return prisma.appointment.updateMany({
    where: { patientId, status: { in: ['scheduled', 'confirmed'] } },
    data: { status: 'cancelled' },
  });
}
export function deleteAppointment(id: number): Promise<Appointment> {
  return prisma.appointment.delete({ where: { appointmentId: id } });
}
