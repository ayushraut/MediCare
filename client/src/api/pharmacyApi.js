import api from "./axios";

export const searchPharmacyPatients = (filters) =>
  api.get("/pharmacy/patients", { params: filters });

export const getPatientBills = (patientId) =>
  api.get(`/pharmacy/patients/${patientId}/bills`);

export const createPharmacyBill = (bill) =>
  api.post("/pharmacy/bills", bill);
