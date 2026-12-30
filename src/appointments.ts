import type { Appointment } from '../generated/prisma/client.js';
import { prisma } from './lib/prisma.js';

export type AppointmentStatus = 'scheduled' | 'cancelled' | 'completed';
export function bookAppointment(patientId: number, doctorId: number, appointmentDate: Date, notes: string | null = null) {
  if (Number.isNaN(appointmentDate.getTime())) throw new Error('Invalid appointment date');
  return prisma.appointment.create({
    data: {
      Patient: { connect: { id: patientId } },
      Doctor: { connect: { id: doctorId } },
      appointmentDate, notes,
    },
    include: { Patient: true, Doctor: true },
  });
}
export function getAppointmentFull(id: number) {
  return prisma.appointment.findUnique({
    where: { id }, include: { Patient: true, Doctor: true },
  });
}
export function getDoctorUpcomingAppointments(doctorId: number, from: Date = new Date()) {
  return prisma.appointment.findMany({
    where: { doctorId, appointmentDate: { gte: from }, status: 'scheduled' },
    include: { Patient: true, Doctor: true }, orderBy: [{ appointmentDate: 'asc' }, { id: 'asc' }],
  });
}
export function setAppointmentStatus(id: number, status: AppointmentStatus): Promise<Appointment> {
  return prisma.appointment.update({ where: { id }, data: { status } });
}
export function cancelAllPatientAppointments(patientId: number) {
  return prisma.appointment.updateMany({
    where: { patientId, status: 'scheduled' },
    data: { status: 'cancelled' },
  });
}
export function deleteAppointment(id: number): Promise<Appointment> {
  return prisma.appointment.delete({ where: { id } });
}
