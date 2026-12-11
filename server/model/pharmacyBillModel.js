import mongoose from "mongoose";

const billItemSchema = new mongoose.Schema(
  {
    medicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medication",
      required: true,
    },
    medicineName: { type: String, required: true },
    dosage: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPricePaise: { type: Number, required: true, min: 0 },
    lineTotalPaise: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const patientSnapshotSchema = new mongoose.Schema(
  {
    barcode: { type: String, required: true },
    givenName: { type: String, required: true },
    familyName: { type: String, required: true },
    mobile: { type: String, required: true },
  },
  { _id: false }
);

const pharmacyBillSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    patient: { type: patientSnapshotSchema, required: true },
    items: {
      type: [billItemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: "An invoice must contain at least one medication",
      },
    },
    totalPaise: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ["INR"], default: "INR" },
  },
  { timestamps: true }
);

pharmacyBillSchema.index({ "items.medicationId": 1 }, { unique: true });

export default mongoose.model("PharmacyBill", pharmacyBillSchema);
