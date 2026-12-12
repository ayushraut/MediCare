import api from "./axios";
import {
  ASSIGN_PATIENT_TO_BED_API,
  CREATE_WARD_API,
  DELETE_WARD_API,
  DISCHARGE_PATIENT_API,
  GET_PATIENT_ADMISSION_API,
  GET_WARDS_API,
} from "./apiEndpoints";

export const getWards = async () => {
  const response = await api.get(GET_WARDS_API);
  return response.data;
};

export const createWard = async (ward) => {
  const response = await api.post(CREATE_WARD_API, ward);
  return response.data;
};

export const deleteWard = async (wardId) => {
  const response = await api.delete(DELETE_WARD_API(wardId));
  return response.data;
};

export const getPatientAdmission = async (patientId) => {
  const response = await api.get(GET_PATIENT_ADMISSION_API(patientId));
  return response.data;
};

export const assignPatientToBed = async (patientId, wardId, bedId) => {
  const response = await api.put(ASSIGN_PATIENT_TO_BED_API(patientId), { wardId, bedId });
  return response.data;
};

export const dischargePatient = async (patientId) => {
  const response = await api.delete(DISCHARGE_PATIENT_API(patientId));
  return response.data;
};
