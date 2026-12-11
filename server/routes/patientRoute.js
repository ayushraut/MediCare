import express from "express";
import {
  createPatient, searchPatients, getPatientById,
  addMedication, getMedications, deleteMedication,getStats,deletePatient,
  addDoctorToPatient, removeDoctorFromPatient
} from "../controller/patientController.js";

const route = express.Router();

route.post("/patient", createPatient);
route.get("/patients/search", searchPatients);   // /:id chya adhi yeu dya
route.get("/patient/:id", getPatientById);
route.post("/patient/:patientId/doctors", addDoctorToPatient);
route.delete("/patient/:patientId/doctors/:doctorId", removeDoctorFromPatient);

route.post("/patient/:patientId/medication", addMedication);
route.get("/patient/:patientId/medications", getMedications);
route.delete("/medication/:id", deleteMedication);

route.get("/stats", getStats);

route.delete("/patient/:id", deletePatient);

export default route;