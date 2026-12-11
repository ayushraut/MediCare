// Use the same axios instance your other API files use.
// Change this import to match your project (e.g. "./axios" or "./api").
import API from "./axios";

export const getDoctors = () => API.get("/doctor/all");
export const getDoctorById = (id) => API.get(`/doctor/getAll/${id}`);
export const createDoctor = (data) => API.post("/doctor/create", data);
export const updateDoctor = (id, data) => API.put(`/doctor/update/${id}`, data);
export const deleteDoctor = (id) => API.delete(`/doctor/delete/${id}`);

// Needs a new backend API (we build this next)
export const assignDoctorToPatient = (patientId, doctorId) =>
  API.put(`/patients/${patientId}/assign-doctor`, { doctorId });