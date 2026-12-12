import api from "./axios";

export const searchPatients = async (filters) => {
  const response = await api.get("/patients/search", { params: filters });
  return response.data;
};

export const getPatient = async (patientId) => {
  const response = await api.get(`/patient/${patientId}`);
  return response.data;
};

export const createPatient = async (patient) => {
  const response = await api.post("/patient", patient);
  return response.data;
};

export const deletePatient = async (patientId) => {
  const response = await api.delete(`/patient/${patientId}`);
  return response.data;
};

export const getPatientMedications = async (patientId) => {
  const response = await api.get(`/patient/${patientId}/medications`);
  return response.data;
};

export const createMedication = async (patientId, medication) => {
  const response = await api.post(`/patient/${patientId}/medication`, medication);
  return response.data;
};

export const deleteMedication = async (medicationId) => {
  const response = await api.delete(`/medication/${medicationId}`);
  return response.data;
};

export const addDoctorToPatient = async (patientId, doctorId, emergency) => {
  const response = await api.post(`/patient/${patientId}/doctors`, { doctorId, emergency });
  return response.data;
};

export const removeDoctorFromPatient = async (patientId, doctorId) => {
  const response = await api.delete(`/patient/${patientId}/doctors/${doctorId}`);
  return response.data;
};
