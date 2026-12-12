import api from "./axios";
import {
  CREATE_APPOINTMENT_API,
  DELETE_APPOINTMENT_API,
  GET_DOCTOR_AVAILABILITY_API,
  GET_PATIENT_APPOINTMENTS_API,
} from "./apiEndpoints";

export const getDoctorAvailability = async (doctorId, month) => {
  const response = await api.get(GET_DOCTOR_AVAILABILITY_API(doctorId), { params: { month } });
  return response.data;
};

export const getPatientAppointments = async (patientId) => {
  const response = await api.get(GET_PATIENT_APPOINTMENTS_API(patientId));
  return response.data;
};

export const bookAppointment = async (appointment) => {
  const response = await api.post(CREATE_APPOINTMENT_API, appointment);
  return response.data;
};

export const cancelAppointment = async (appointmentId) => {
  const response = await api.delete(DELETE_APPOINTMENT_API(appointmentId));
  return response.data;
};
