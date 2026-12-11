import mongoose from "mongoose";

const bedSchema = new mongoose.Schema({
  bedNumber: { type: String, required: true, trim: true },
});

const wardSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    wardType: {
      type: String,
      enum: ["General", "ICU", "Maternity", "Pediatric", "Emergency", "Other"],
      required: true,
    },
    floor: { type: String, required: true, trim: true },
    beds: {
      type: [bedSchema],
      validate: {
        validator: (beds) => beds.length > 0,
        message: "A ward must have at least one bed",
      },
    },
  },
  { timestamps: true }
);

export default mongoose.model("Ward", wardSchema);
