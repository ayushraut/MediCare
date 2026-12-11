import express from "express";
import {
  assignPatientToBed,
  createWard,
  dischargePatient,
  getPatientAdmission,
  getWards,
} from "../controller/wardController.js";

const route = express.Router();

route.get("/wards", getWards);
route.post("/wards", createWard);
route.get("/patient/:patientId/admission", getPatientAdmission);
route.put("/patient/:patientId/admission", assignPatientToBed);
route.delete("/patient/:patientId/admission", dischargePatient);

export default route;
