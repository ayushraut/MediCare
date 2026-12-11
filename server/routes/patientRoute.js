import express from "express";
import {
  createPatient, searchPatients, getPatientById,
  addMedication, getMedications, deleteMedication,getStats,deletePatient
} from "../controller/patientController.js";

import { createDoctor } from "../controller/doctorController.js";

const route = express.Router();

route.post("/patient", createPatient);
route.get("/patients/search", searchPatients);   // /:id chya adhi yeu dya
route.get("/patient/:id", getPatientById);

route.post("/patient/:patientId/medication", addMedication);
route.get("/patient/:patientId/medications", getMedications);
route.delete("/medication/:id", deleteMedication);

route.get("/stats", getStats);

route.delete("/patient/:id", deletePatient);

route.post("/doctor", createDoctor)

export default route;