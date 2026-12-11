import api from "./axios";

export const getWards = () => api.get("/wards");
export const createWard = (ward) => api.post("/wards", ward);
export const deleteWard = (wardId) => api.delete(`/wards/${wardId}`);
export const getPatientAdmission = (patientId) =>
  api.get(`/patient/${patientId}/admission`);
export const assignPatientToBed = (patientId, wardId, bedId) =>
  api.put(`/patient/${patientId}/admission`, { wardId, bedId });
export const dischargePatient = (patientId) =>
  api.delete(`/patient/${patientId}/admission`);
