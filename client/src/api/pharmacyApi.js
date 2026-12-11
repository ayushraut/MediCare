import api from "./axios";

export const searchPharmacyPatients = (query) =>
  api.get("/pharmacy/patients", { params: { query } });

export const getPatientBills = (patientId) =>
  api.get(`/pharmacy/patients/${patientId}/bills`);

export const createPharmacyBill = (bill) =>
  api.post("/pharmacy/bills", bill);
