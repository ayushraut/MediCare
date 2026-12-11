import mongoose from "mongoose";
import Appointment from "../model/appointmentModel.js";
import Doctor from "../model/doctorModel.js";
import Patient from "../model/patientModel.js";

const SLOT_MINUTES = 15;
const OPEN_MINUTES = 9 * 60;
const CLOSE_MINUTES = 17 * 60;

const getHospitalDateTime = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: process.env.HOSPITAL_TIME_ZONE || "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: `${values.hour}:${values.minute}`,
  };
};

const isValidDate = (date) => {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const [year, month, day] = date.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year
    && parsed.getUTCMonth() === month - 1
    && parsed.getUTCDate() === day;
};

const isBookableDate = (date, today) => {
  const dayOfWeek = new Date(`${date}T00:00:00Z`).getUTCDay();
  return date >= today && dayOfWeek >= 1 && dayOfWeek <= 5;
};

const createSlots = () => {
  const slots = [];
  for (let minutes = OPEN_MINUTES; minutes + SLOT_MINUTES <= CLOSE_MINUTES; minutes += SLOT_MINUTES) {
    slots.push(`${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`);
  }
  return slots;
};

const isFutureSlot = (date, time, now) =>
  date > now.date || (date === now.date && time > now.time);

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getDoctorAvailability = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { month } = req.query;
    if (!validId(doctorId)) {
      return res.status(400).json({ message: "A valid doctor ID is required" });
    }
    if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.status(400).json({ message: "Month must use YYYY-MM format" });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    const [year, monthNumber] = month.split("-").map(Number);
    const firstDate = `${month}-01`;
    const nextMonth = new Date(Date.UTC(year, monthNumber, 1));
    const lastDate = `${nextMonth.getUTCFullYear()}-${String(nextMonth.getUTCMonth() + 1).padStart(2, "0")}-01`;
    const appointments = await Appointment.find({
      doctorId,
      status: "booked",
      appointmentDate: { $gte: firstDate, $lt: lastDate },
    }).select("appointmentDate startTime");

    const bookedSlots = new Map();
    appointments.forEach(({ appointmentDate, startTime }) => {
      if (!bookedSlots.has(appointmentDate)) bookedSlots.set(appointmentDate, new Set());
      bookedSlots.get(appointmentDate).add(startTime);
    });

    const { date: today, time: currentTime } = getHospitalDateTime();
    const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    const slots = createSlots();
    const days = Array.from({ length: daysInMonth }, (_, index) => {
      const date = `${month}-${String(index + 1).padStart(2, "0")}`;
      const availableSlots = isBookableDate(date, today)
        ? slots.filter((slot) =>
            !bookedSlots.get(date)?.has(slot)
            && (date !== today || slot > currentTime)
          )
        : [];
      return { date, availableSlots };
    });

    res.status(200).json({ days, today });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPatientAppointments = async (req, res) => {
  try {
    const { patientId } = req.params;
    if (!validId(patientId)) {
      return res.status(400).json({ message: "A valid patient ID is required" });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) return res.status(404).json({ message: "Patient not found" });

    const appointments = await Appointment.find({ patientId })
      .populate("doctorId", "drName drSurname")
      .sort({ appointmentDate: 1, startTime: 1 });
    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const bookAppointment = async (req, res) => {
  try {
    const { patientId, doctorId, appointmentDate, startTime } = req.body;
    if (!validId(patientId) || !validId(doctorId)) {
      return res.status(400).json({ message: "Valid patient and doctor IDs are required" });
    }
    if (!isValidDate(appointmentDate)) {
      return res.status(400).json({ message: "A valid appointment date is required" });
    }

    const [patient, doctor] = await Promise.all([
      Patient.findById(patientId),
      Doctor.findById(doctorId),
    ]);
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    const now = getHospitalDateTime();
    const slotIsValid = createSlots().includes(startTime);
    if (!isBookableDate(appointmentDate, now.date) || !slotIsValid || !isFutureSlot(appointmentDate, startTime, now)) {
      return res.status(400).json({
        message: "Choose a future weekday slot between 9:00 AM and 5:00 PM",
      });
    }

    const appointment = await Appointment.create({
      patientId,
      doctorId,
      appointmentDate,
      startTime,
    });
    await appointment.populate("doctorId", "drName drSurname");
    res.status(201).json(appointment);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This doctor or patient already has an appointment at that time" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};

export const cancelAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    if (!validId(appointmentId)) {
      return res.status(400).json({ message: "A valid appointment ID is required" });
    }

    const appointment = await Appointment.findOneAndUpdate(
      { _id: appointmentId, status: "booked" },
      { status: "cancelled" },
      { new: true }
    );
    if (!appointment) {
      return res.status(404).json({ message: "Active appointment not found" });
    }

    res.status(200).json({ message: "Appointment cancelled" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
