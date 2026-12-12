import api from "./axios";

export const getDoctors = async () => {
  const response = await api.get("/doctor/all");
  return response.data;
};

export const getDoctorById = async (id) => {
  const response = await api.get(`/doctor/getAll/${id}`);
  return response.data;
};

export const createDoctor = async (data) => {
  const response = await api.post("/doctor/create", data);
  return response.data;
};

export const updateDoctor = async (id, data) => {
  const response = await api.put(`/doctor/update/${id}`, data);
  return response.data;
};

export const deleteDoctor = async (id) => {
  const response = await api.delete(`/doctor/delete/${id}`);
  return response.data;
};

export const assignDoctorToPatient = async (patientId, doctorId) => {
  const response = await api.put(`/patients/${patientId}/assign-doctor`, { doctorId });
  return response.data;
};