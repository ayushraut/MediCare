import api from "./axios";
import {
  CREATE_PHARMACY_BILL_API,
  GET_PATIENT_BILLS_API,
  SEARCH_PHARMACY_PATIENTS_API,
} from "./apiEndpoints";

export const searchPharmacyPatients = async (filters) => {
  const response = await api.get(SEARCH_PHARMACY_PATIENTS_API, { params: filters });
  return response.data;
};

export const getPatientBills = async (patientId) => {
  const response = await api.get(GET_PATIENT_BILLS_API(patientId));
  return response.data;
};

export const createPharmacyBill = async (bill) => {
  const response = await api.post(CREATE_PHARMACY_BILL_API, bill);
  return response.data;
};
