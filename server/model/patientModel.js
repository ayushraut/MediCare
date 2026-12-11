import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    barcode: { type: String, unique: true },          // auto generate
    givenName: { type: String, required: true, trim: true },
    familyName: { type: String, required: true, trim: true },
    sex: { type: String, enum: ["Male", "Female", "Other"], required: true },
    birthDate: { type: Date, required: true },
    mobile: { type: String, required: true },
    doctors: [{ type: mongoose.Schema.Types.ObjectId, ref: "Doctor" }],
  },
  { timestamps: true }
);

export default mongoose.model("Patient", patientSchema);