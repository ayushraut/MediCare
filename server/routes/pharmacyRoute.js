import express from "express";
import {
  createPharmacyBill,
  getPatientBills,
  searchPharmacyPatients,
} from "../controller/pharmacyController.js";

const route = express.Router();

route.get("/pharmacy/patients", searchPharmacyPatients);
route.get("/pharmacy/patients/:patientId/bills", getPatientBills);
route.post("/pharmacy/bills", createPharmacyBill);

export default route;
