import mongoose from "mongoose";

const admissionSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    wardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ward",
      required: true,
    },
    bedId: { type: mongoose.Schema.Types.ObjectId, required: true },
    admittedAt: { type: Date, default: Date.now },
    dischargedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

admissionSchema.index(
  { patientId: 1 },
  { unique: true, partialFilterExpression: { dischargedAt: null } }
);
admissionSchema.index(
  { wardId: 1, bedId: 1 },
  { unique: true, partialFilterExpression: { dischargedAt: null } }
);

export default mongoose.model("Admission", admissionSchema);
