import express from "express";
import {
  bookAppointment,
  cancelAppointment,
  getDoctorAvailability,
  getPatientAppointments,
} from "../controller/appointmentController.js";

const route = express.Router();

route.get("/doctors/:doctorId/availability", getDoctorAvailability);
route.get("/patients/:patientId/appointments", getPatientAppointments);
route.post("/appointments", bookAppointment);
route.delete("/appointments/:appointmentId", cancelAppointment);

export default route;
