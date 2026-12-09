import express from "express";
import { register, login, forgotPassword, resetPassword } from "../controller/authController.js";

const route = express.Router();

route.post("/register", register);
route.post("/login", login);
route.post("/forgot-password", forgotPassword);
route.post("/reset-password", resetPassword);

export default route;