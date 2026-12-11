import api from "./axios";

export const addDoctorToPatient = (patientId, doctorId, emergency) =>
  api.post(`/patient/${patientId}/doctors`, { doctorId, emergency });

export const removeDoctorFromPatient = (patientId, doctorId) =>
  api.delete(`/patient/${patientId}/doctors/${doctorId}`);
