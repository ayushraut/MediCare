import api from "./axios";
import {
  ADD_DOCTOR_TO_PATIENT_API,
  ASSIGN_DOCTOR_TO_PATIENT_API,
  CREATE_PATIENT_API,
  CREATE_PATIENT_MEDICATION_API,
  DELETE_MEDICATION_API,
  DELETE_PATIENT_API,
  GET_PATIENT_API,
  GET_PATIENT_MEDICATIONS_API,
  REMOVE_DOCTOR_FROM_PATIENT_API,
  SEARCH_PATIENTS_API,
} from "./apiEndpoints";

export const searchPatients = async (filters) => {
  const response = await api.get(SEARCH_PATIENTS_API, { params: filters });
  return response.data;
};

export const getPatient = async (patientId) => {
  const response = await api.get(GET_PATIENT_API(patientId));
  return response.data;
};

export const createPatient = async (patient) => {
  const response = await api.post(CREATE_PATIENT_API, patient);
  return response.data;
};

export const deletePatient = async (patientId) => {
  const response = await api.delete(DELETE_PATIENT_API(patientId));
  return response.data;
};

export const getPatientMedications = async (patientId) => {
  const response = await api.get(GET_PATIENT_MEDICATIONS_API(patientId));
  return response.data;
};

export const createMedication = async (patientId, medication) => {
  const response = await api.post(CREATE_PATIENT_MEDICATION_API(patientId), medication);
  return response.data;
};

export const deleteMedication = async (medicationId) => {
  const response = await api.delete(DELETE_MEDICATION_API(medicationId));
  return response.data;
};

export const addDoctorToPatient = async (patientId, doctorId, emergency) => {
  const response = await api.post(ADD_DOCTOR_TO_PATIENT_API(patientId), { doctorId, emergency });
  return response.data;
};

export const removeDoctorFromPatient = async (patientId, doctorId) => {
  const response = await api.delete(REMOVE_DOCTOR_FROM_PATIENT_API(patientId, doctorId));
  return response.data;
};

export const assignDoctorToPatient = async (patientId, doctorId) => {
  const response = await api.put(ASSIGN_DOCTOR_TO_PATIENT_API(patientId), { doctorId });
  return response.data;
};
