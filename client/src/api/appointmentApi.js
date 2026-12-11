import api from "./axios";

export const getDoctorAvailability = (doctorId, month) =>
  api.get(`/doctors/${doctorId}/availability`, { params: { month } });

export const getPatientAppointments = (patientId) =>
  api.get(`/patients/${patientId}/appointments`);

export const bookAppointment = (appointment) =>
  api.post("/appointments", appointment);

export const cancelAppointment = (appointmentId) =>
  api.delete(`/appointments/${appointmentId}`);
