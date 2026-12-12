import api from "./axios";

export const getWards = async () => {
  const response = await api.get("/wards");
  return response.data;
};

export const createWard = async (ward) => {
  const response = await api.post("/wards", ward);
  return response.data;
};

export const deleteWard = async (wardId) => {
  const response = await api.delete(`/wards/${wardId}`);
  return response.data;
};

export const getPatientAdmission = async (patientId) => {
  const response = await api.get(`/patient/${patientId}/admission`);
  return response.data;
};

export const assignPatientToBed = async (patientId, wardId, bedId) => {
  const response = await api.put(`/patient/${patientId}/admission`, { wardId, bedId });
  return response.data;
};

export const dischargePatient = async (patientId) => {
  const response = await api.delete(`/patient/${patientId}/admission`);
  return response.data;
};
