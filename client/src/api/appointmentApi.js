import api from "./axios";

export const getDoctorAvailability = async (doctorId, month) => {
  const response = await api.get(`/doctors/${doctorId}/availability`, { params: { month } });
  return response.data;
};

export const getPatientAppointments = async (patientId) => {
  const response = await api.get(`/patients/${patientId}/appointments`);
  return response.data;
};

export const bookAppointment = async (appointment) => {
  const response = await api.post("/appointments", appointment);
  return response.data;
};

export const cancelAppointment = async (appointmentId) => {
  const response = await api.delete(`/appointments/${appointmentId}`);
  return response.data;
};
