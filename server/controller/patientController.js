import Patient from "../model/patientModel.js";
import Medication from "../model/medicationModel.js";
import Doctor from "../model/doctorModel.js";
import Counter from "../model/counterModel.js";
import Admission from "../model/admissionModel.js";
import Appointment from "../model/appointmentModel.js";
import mongoose from "mongoose";

// barcode generate
const generateBarcode = async () => {
    const counter = await Counter.findOneAndUpdate(
        { _id: "patientBarcode" },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
    );
    return "PAT" + counter.seq;
};

// ---------- ADD PATIENT ----------
export const createPatient = async (req, res) => {
    try {
        const { givenName, familyName, sex, birthDate, mobile } = req.body;

        if (!givenName || !familyName || !sex || !birthDate || !mobile) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const patient = await Patient.create({
            barcode: await generateBarcode(),   // <-- await
            givenName,
            familyName,
            sex,
            birthDate,
            mobile,
        });

        res.status(201).json(patient);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ---------- SEARCH PATIENTS (with pagination) ----------
// GET /api/patients/search?barcode=&givenName=&familyName=&sex=&birthDate=&mobile=&page=1&limit=10
export const searchPatients = async (req, res) => {
    try {
        const { barcode, givenName, familyName, sex, birthDate, mobile } = req.query;
        const filter = {};

        if (barcode) filter.barcode = barcode.trim();
        if (givenName) filter.givenName = { $regex: givenName.trim(), $options: "i" };
        if (familyName) filter.familyName = { $regex: familyName.trim(), $options: "i" };
        if (sex) filter.sex = sex;
        if (mobile) filter.mobile = { $regex: mobile.trim() };
        if (birthDate) {
            const start = new Date(birthDate);
            const end = new Date(birthDate);
            end.setDate(end.getDate() + 1);
            filter.birthDate = { $gte: start, $lt: end };
        }

        const page = Math.max(parseInt(req.query.page) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);

        const [patients, total] = await Promise.all([
            Patient.find(filter)
                .populate("doctors", "drName drSurname")
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            Patient.countDocuments(filter),
        ]);

        res.status(200).json({
            patients,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ---------- GET PATIENT BY ID ----------
export const getPatientById = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id).populate("doctors");
        if (!patient) return res.status(404).json({ message: "Patient not found" });
        res.status(200).json(patient);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ---------- ASSIGN DOCTOR TO PATIENT ----------
export const addDoctorToPatient = async (req, res) => {
    try {
        const { patientId } = req.params;
        const { doctorId, emergency } = req.body;

        if (emergency !== true) {
            return res.status(400).json({ message: "Direct doctor assignment is only allowed for emergencies" });
        }
        if (!mongoose.Types.ObjectId.isValid(patientId) || !mongoose.Types.ObjectId.isValid(doctorId)) {
            return res.status(400).json({ message: "Valid patient and doctor IDs are required" });
        }

        const [patient, doctor] = await Promise.all([
            Patient.findById(patientId),
            Doctor.findById(doctorId),
        ]);
        if (!patient) return res.status(404).json({ message: "Patient not found" });
        if (!doctor) return res.status(404).json({ message: "Doctor not found" });

        await Patient.updateOne({ _id: patientId }, { $addToSet: { doctors: doctorId } });
        const updatedPatient = await Patient.findById(patientId).populate("doctors");
        res.status(200).json(updatedPatient);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ---------- REMOVE DOCTOR FROM PATIENT ----------
export const removeDoctorFromPatient = async (req, res) => {
    try {
        const { patientId, doctorId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(patientId) || !mongoose.Types.ObjectId.isValid(doctorId)) {
            return res.status(400).json({ message: "Valid patient and doctor IDs are required" });
        }

        const patient = await Patient.findByIdAndUpdate(
            patientId,
            { $pull: { doctors: doctorId } },
            { new: true }
        ).populate("doctors");
        if (!patient) return res.status(404).json({ message: "Patient not found" });

        res.status(200).json(patient);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ---------- ADD MEDICATION ----------
export const addMedication = async (req, res) => {
    try {
        const { patientId } = req.params;
        const patient = await Patient.findById(patientId);
        if (!patient) return res.status(404).json({ message: "Patient not found" });

        const medication = await Medication.create({ ...req.body, patientId });
        res.status(201).json(medication);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ---------- GET MEDICATIONS OF A PATIENT ----------
export const getMedications = async (req, res) => {
    try {
        const meds = await Medication.find({ patientId: req.params.patientId }).sort({ createdAt: -1 });
        res.status(200).json(meds);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ---------- DELETE MEDICATION ----------
export const deleteMedication = async (req, res) => {
    try {
        await Medication.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Medication deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ---------- DASHBOARD STATS ----------
export const getStats = async (req, res) => {
    try {
        const [patients, medications, recent] = await Promise.all([
            Patient.countDocuments(),
            Medication.countDocuments(),
            Patient.find().sort({ createdAt: -1 }).limit(5),
        ]);
        res.status(200).json({ patients, medications, recent });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ---------- DELETE PATIENT (death) ----------
export const deletePatient = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);
        if (!patient) return res.status(404).json({ message: "Patient not found" });

        // adhi tyachya medications delete kara, mag patient
        await Medication.deleteMany({ patientId: patient._id });
        await Admission.updateMany(
            { patientId: patient._id, dischargedAt: null },
            { dischargedAt: new Date() }
        );
        await Appointment.deleteMany({ patientId: patient._id });
        await patient.deleteOne();

        res.status(200).json({ message: "Patient removed from database" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};