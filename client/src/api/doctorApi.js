import api from "./axios";
import {
  CREATE_DOCTOR_API,
  DELETE_DOCTOR_API,
  GET_DOCTOR_API,
  GET_DOCTORS_API,
  UPDATE_DOCTOR_API,
} from "./apiEndpoints";

export const getDoctors = async () => {
  const response = await api.get(GET_DOCTORS_API);
  return response.data;
};

export const getDoctorById = async (id) => {
  const response = await api.get(GET_DOCTOR_API(id));
  return response.data;
};

export const createDoctor = async (data) => {
  const response = await api.post(CREATE_DOCTOR_API, data);
  return response.data;
};

export const updateDoctor = async (id, data) => {
  const response = await api.put(UPDATE_DOCTOR_API(id), data);
  return response.data;
};

export const deleteDoctor = async (id) => {
  const response = await api.delete(DELETE_DOCTOR_API(id));
  return response.data;
};