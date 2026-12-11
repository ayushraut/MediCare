import express from "express";
import {
  assignPatientToBed,
  createWard,
  deleteWard,
  dischargePatient,
  getPatientAdmission,
  getWards,
} from "../controller/wardController.js";

const route = express.Router();

route.get("/wards", getWards);
route.post("/wards", createWard);
route.delete("/wards/:wardId", deleteWard);
route.get("/patient/:patientId/admission", getPatientAdmission);
route.put("/patient/:patientId/admission", assignPatientToBed);
route.delete("/patient/:patientId/admission", dischargePatient);

export default route;
