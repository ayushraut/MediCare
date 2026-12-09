import mongoose from "mongoose";

const medicationSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    medicineName: { type: String, required: true },
    dosage: { type: String, required: true },      // e.g. 500mg
    frequency: { type: String, required: true },   // e.g. Twice a day
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    notes: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model("Medication", medicationSchema);