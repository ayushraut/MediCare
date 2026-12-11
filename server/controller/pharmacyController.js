import mongoose from "mongoose";
import Counter from "../model/counterModel.js";
import Medication from "../model/medicationModel.js";
import Patient from "../model/patientModel.js";
import PharmacyBill from "../model/pharmacyBillModel.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const validId = (id) => mongoose.Types.ObjectId.isValid(id);

export const searchPharmacyPatients = async (req, res) => {
  try {
    const fields = ["givenName", "familyName", "barcode"];
    const filters = {};
    for (const field of fields) {
      const value = typeof req.query[field] === "string" ? req.query[field].trim() : "";
      if (value && value.length < 2) {
        return res.status(400).json({ message: "Use at least 2 characters in each search field" });
      }
      if (value) filters[field] = new RegExp(escapeRegex(value), "i");
    }
    if (Object.keys(filters).length === 0) {
      return res.status(400).json({ message: "Enter a patient name or barcode to search" });
    }

    const patients = await Patient.find(filters)
      .select("barcode givenName familyName mobile")
      .sort({ givenName: 1, familyName: 1 })
      .limit(20);

    res.status(200).json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPatientBills = async (req, res) => {
  try {
    const { patientId } = req.params;
    if (!validId(patientId)) {
      return res.status(400).json({ message: "A valid patient ID is required" });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) return res.status(404).json({ message: "Patient not found" });

    const bills = await PharmacyBill.find({ patientId }).sort({ createdAt: -1 });
    res.status(200).json(bills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createPharmacyBill = async (req, res) => {
  try {
    const { patientId, items } = req.body;
    if (!validId(patientId)) {
      return res.status(400).json({ message: "A valid patient ID is required" });
    }
    if (!Array.isArray(items) || items.length < 1 || items.length > 100) {
      return res.status(400).json({ message: "Select between 1 and 100 medications" });
    }

    const medicationIds = items.map((item) => item?.medicationId);
    if (
      medicationIds.some((id) => !validId(id))
      || new Set(medicationIds.map(String)).size !== medicationIds.length
    ) {
      return res.status(400).json({ message: "Each medication must be selected only once" });
    }

    const normalizedItems = [];
    for (const item of items) {
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unitPrice);
      const unitPricePaise = Math.round(unitPrice * 100);
      if (
        item.unitPrice === undefined
        || item.unitPrice === null
        || item.unitPrice === ""
        || !Number.isInteger(quantity)
        || quantity < 1
        || quantity > 100000
        || !Number.isFinite(unitPrice)
        || unitPrice < 0
        || !Number.isSafeInteger(unitPricePaise)
      ) {
        return res.status(400).json({
          message: "Quantity must be a positive whole number and unit price must be zero or more",
        });
      }

      normalizedItems.push({ medicationId: item.medicationId, quantity, unitPricePaise });
    }

    const [patient, medications, previouslyBilled] = await Promise.all([
      Patient.findById(patientId),
      Medication.find({ patientId, _id: { $in: medicationIds } }),
      PharmacyBill.exists({ "items.medicationId": { $in: medicationIds } }),
    ]);
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    if (medications.length !== medicationIds.length) {
      return res.status(400).json({ message: "One or more medications do not belong to this patient" });
    }
    if (previouslyBilled) {
      return res.status(409).json({ message: "One or more selected medications have already been billed" });
    }

    const medicationById = new Map(medications.map((medication) => [String(medication._id), medication]));
    let totalPaise = 0;
    const billItems = normalizedItems.map((item) => {
      const medication = medicationById.get(String(item.medicationId));
      const lineTotalPaise = item.quantity * item.unitPricePaise;
      totalPaise += lineTotalPaise;
      return {
        medicationId: medication._id,
        medicineName: medication.medicineName,
        dosage: medication.dosage,
        quantity: item.quantity,
        unitPricePaise: item.unitPricePaise,
        lineTotalPaise,
      };
    });

    if (!Number.isSafeInteger(totalPaise)) {
      return res.status(400).json({ message: "Invoice total is too large" });
    }

    const counter = await Counter.findOneAndUpdate(
      { _id: "pharmacyInvoice" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    const bill = await PharmacyBill.create({
      invoiceNumber: `PH-${String(counter.seq).padStart(6, "0")}`,
      patientId,
      patient: {
        barcode: patient.barcode,
        givenName: patient.givenName,
        familyName: patient.familyName,
        mobile: patient.mobile,
      },
      items: billItems,
      totalPaise,
      currency: "INR",
    });

    res.status(201).json(bill);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "A selected medication was already billed. Refresh the patient records and try again." });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};
