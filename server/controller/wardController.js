import mongoose from "mongoose";
import Admission from "../model/admissionModel.js";
import Patient from "../model/patientModel.js";
import Ward from "../model/wardModel.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getWards = async (_req, res) => {
  try {
    const [wards, admissions] = await Promise.all([
      Ward.find().sort({ name: 1 }),
      Admission.find({ dischargedAt: null }).populate(
        "patientId",
        "barcode givenName familyName"
      ),
    ]);

    const admissionsByBed = new Map(
      admissions.map((admission) => [
        `${admission.wardId}:${admission.bedId}`,
        admission,
      ])
    );

    res.status(200).json(
      wards.map((ward) => ({
        ...ward.toObject(),
        beds: ward.beds.map((bed) => {
          const admission = admissionsByBed.get(`${ward._id}:${bed._id}`);
          return {
            ...bed.toObject(),
            admission: admission
              ? {
                  _id: admission._id,
                  admittedAt: admission.admittedAt,
                  patient: admission.patientId,
                }
              : null,
          };
        }),
      }))
    );
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createWard = async (req, res) => {
  try {
    const { name, wardType, floor, bedCount } = req.body;
    const count = Number(bedCount);

    if (!name?.trim() || !floor?.trim() || !wardType || !Number.isInteger(count) || count < 1 || count > 200) {
      return res.status(400).json({
        message: "Ward name, type, floor, and a bed count from 1 to 200 are required",
      });
    }

    const ward = await Ward.create({
      name: name.trim(),
      wardType,
      floor: floor.trim(),
      beds: Array.from({ length: count }, (_, index) => ({
        bedNumber: `${name.trim()}-${index + 1}`,
      })),
    });

    res.status(201).json(ward);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "A ward with this name already exists" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};

export const deleteWard = async (req, res) => {
  try {
    const { wardId } = req.params;
    if (!isValidId(wardId)) {
      return res.status(400).json({ message: "A valid ward ID is required" });
    }

    const ward = await Ward.findById(wardId);
    if (!ward) return res.status(404).json({ message: "Ward not found" });

    const activeAdmissions = await Admission.countDocuments({
      wardId,
      dischargedAt: null,
    });
    if (activeAdmissions > 0) {
      return res.status(409).json({
        message: "Discharge all patients from this ward before deleting it",
      });
    }

    await ward.deleteOne();
    res.status(200).json({ message: "Ward deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPatientAdmission = async (req, res) => {
  try {
    const { patientId } = req.params;
    if (!isValidId(patientId)) {
      return res.status(400).json({ message: "A valid patient ID is required" });
    }

    const admission = await Admission.findOne({
      patientId,
      dischargedAt: null,
    }).populate("wardId");

    res.status(200).json(admission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const assignPatientToBed = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { wardId, bedId } = req.body;
    if (!isValidId(patientId) || !isValidId(wardId) || !isValidId(bedId)) {
      return res.status(400).json({ message: "Valid patient, ward, and bed IDs are required" });
    }

    const [patient, ward, existingAdmission] = await Promise.all([
      Patient.findById(patientId),
      Ward.findById(wardId),
      Admission.findOne({ patientId, dischargedAt: null }),
    ]);

    if (!patient) return res.status(404).json({ message: "Patient not found" });
    if (!ward) return res.status(404).json({ message: "Ward not found" });
    if (existingAdmission) {
      return res.status(409).json({ message: "Discharge the patient before assigning another bed" });
    }

    const bed = ward.beds.id(bedId);
    if (!bed) return res.status(404).json({ message: "Bed not found in this ward" });

    const admission = await Admission.create({ patientId, wardId, bedId });
    const populatedAdmission = await admission.populate("wardId");
    res.status(201).json(populatedAdmission);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "The patient or bed already has an active admission" });
    }
    res.status(500).json({ message: error.message });
  }
};

export const dischargePatient = async (req, res) => {
  try {
    const { patientId } = req.params;
    if (!isValidId(patientId)) {
      return res.status(400).json({ message: "A valid patient ID is required" });
    }

    const admission = await Admission.findOneAndUpdate(
      { patientId, dischargedAt: null },
      { dischargedAt: new Date() },
      { new: true }
    );

    if (!admission) {
      return res.status(404).json({ message: "Patient has no active admission" });
    }

    res.status(200).json({ message: "Patient discharged and bed released" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
