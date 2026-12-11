import express from "express"

import { createDoctor, searchDoctor, searchById, updateDoctor, deleteDoctor } from "../controller/doctorController.js"

const routes = express.Router()

routes.post("/create", createDoctor)
routes.get("/all", searchDoctor)
routes.get("/getAll/:id", searchById)
routes.update("/update", updateDoctor)
routes.delete("/delete", deleteDoctor)

export default routes;