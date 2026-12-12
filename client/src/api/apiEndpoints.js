export const REGISTER_API = "/auth/register";
export const LOGIN_API = "/auth/login";
export const FORGOT_PASSWORD_API = "/auth/forgot-password";
export const RESET_PASSWORD_API = "/auth/reset-password";

export const GET_USERS_API = "/users";

export const SEARCH_PATIENTS_API = "/patients/search";
export const GET_PATIENT_API = (patientId) => `/patient/${patientId}`;
export const CREATE_PATIENT_API = "/patient";
export const DELETE_PATIENT_API = (patientId) => `/patient/${patientId}`;
export const GET_PATIENT_MEDICATIONS_API = (patientId) => `/patient/${patientId}/medications`;
export const CREATE_PATIENT_MEDICATION_API = (patientId) => `/patient/${patientId}/medication`;
export const DELETE_MEDICATION_API = (medicationId) => `/medication/${medicationId}`;
export const ADD_DOCTOR_TO_PATIENT_API = (patientId) => `/patient/${patientId}/doctors`;
export const REMOVE_DOCTOR_FROM_PATIENT_API = (patientId, doctorId) =>
  `/patient/${patientId}/doctors/${doctorId}`;
export const ASSIGN_DOCTOR_TO_PATIENT_API = (patientId) =>
  `/patients/${patientId}/assign-doctor`;

export const GET_DOCTORS_API = "/doctor/all";
export const GET_DOCTOR_API = (doctorId) => `/doctor/getAll/${doctorId}`;
export const CREATE_DOCTOR_API = "/doctor/create";
export const UPDATE_DOCTOR_API = (doctorId) => `/doctor/update/${doctorId}`;
export const DELETE_DOCTOR_API = (doctorId) => `/doctor/delete/${doctorId}`;

export const GET_WARDS_API = "/wards";
export const CREATE_WARD_API = "/wards";
export const DELETE_WARD_API = (wardId) => `/wards/${wardId}`;
export const GET_PATIENT_ADMISSION_API = (patientId) => `/patient/${patientId}/admission`;
export const ASSIGN_PATIENT_TO_BED_API = (patientId) => `/patient/${patientId}/admission`;
export const DISCHARGE_PATIENT_API = (patientId) => `/patient/${patientId}/admission`;

export const GET_DOCTOR_AVAILABILITY_API = (doctorId) => `/doctors/${doctorId}/availability`;
export const GET_PATIENT_APPOINTMENTS_API = (patientId) => `/patients/${patientId}/appointments`;
export const CREATE_APPOINTMENT_API = "/appointments";
export const DELETE_APPOINTMENT_API = (appointmentId) => `/appointments/${appointmentId}`;

export const SEARCH_PHARMACY_PATIENTS_API = "/pharmacy/patients";
export const GET_PATIENT_BILLS_API = (patientId) => `/pharmacy/patients/${patientId}/bills`;
export const CREATE_PHARMACY_BILL_API = "/pharmacy/bills";
