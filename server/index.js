import express from "express";
import mongoose from "mongoose";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import patientRoute from "./routes/patientRoute.js";
import cors from "cors"
import authRoute from "./routes/authRoute.js";
import { protect } from "./middleware/authMiddleware.js";

dotenv.config();

const app = express();

// Middleware
app.use(bodyParser.json());

// app.use(cors());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  })
);              
app.use(express.json());
// Test route
app.get("/", (req, res) => {
  res.send("Hospital API is running");
});

app.use("/api/auth", authRoute);          // public (login, register)
app.use("/api", protect, patientRoute);   // login shivay patient APIs chalnar nahit

const PORT = process.env.PORT || 7000;
const MONGOURL = process.env.MONGO_URL;

// MongoDB Connection
mongoose
    .connect(MONGOURL)
    .then(() => {
        console.log("DB Connected");

        app.listen(PORT, () => {
            console.log(`Server is running on port: ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error);
    });