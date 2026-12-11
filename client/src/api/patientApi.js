import api from "./axios";

export const addDoctorToPatient = (patientId, doctorId) =>
  api.post(`/patient/${patientId}/doctors`, { doctorId });

export const removeDoctorFromPatient = (patientId, doctorId) =>
  api.delete(`/patient/${patientId}/doctors/${doctorId}`);
