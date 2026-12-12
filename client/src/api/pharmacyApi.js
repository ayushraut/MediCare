import api from "./axios";

export const searchPharmacyPatients = async (filters) => {
  const response = await api.get("/pharmacy/patients", { params: filters });
  return response.data;
};

export const getPatientBills = async (patientId) => {
  const response = await api.get(`/pharmacy/patients/${patientId}/bills`);
  return response.data;
};

export const createPharmacyBill = async (bill) => {
  const response = await api.post("/pharmacy/bills", bill);
  return response.data;
};
