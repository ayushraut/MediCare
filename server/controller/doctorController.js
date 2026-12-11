import Doctor from "../model/doctorModel.js"
import Patient from "../model/patientModel.js"
import Appointment from "../model/appointmentModel.js"

// create doctor

export const createDoctor = async (req, res) => {
    try {
        const { drName, drSurname, drMobile, drEmail } = req.body;
        const doctor = await Doctor.create({
            drName,
            drSurname,
            drMobile,
            drEmail
        })
        res.status(201).json(doctor)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// Find Doctor

export const searchDoctor = async (req, res) => {
    try {
        const findDoctor = await Doctor.find()
        res.status(200).json(findDoctor)
    } catch (error) {
        res.status(500).json({ message: "Not Found" })
    }
}

// Find By Id

export const searchById = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id)
        if (!doctor) {
            return res.status(404).json({ message: "Not Found" })
        }
        res.status(200).json(doctor)
    } catch (error) {
        res.status(500).json({ message: "Not Found" })
    }
}

// Update Doctor

export const updateDoctor = async (req, res) => {
    try {
        const { drName, drSurname, drMobile, drEmail } = req.body;
        const doctor = await Doctor.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )
        if (!doctor) {
            return res.status(404).json({ message: "Not Update" })
        }
        res.status(200).json(doctor)

    } catch {
        res.status(500).json({ message: "Not Update" })
    }
}

// Delete Doctor

export const deleteDoctor = async (req, res) => {
    try {
        const doctor = await Doctor.findByIdAndDelete(req.params.id)
        if (!doctor) {
            return res.status(404).json({ message: "Delete Doctor" })
        }
        await Appointment.updateMany(
            { doctorId: doctor._id, status: "booked" },
            { status: "cancelled" }
        )
        await Patient.updateMany(
            { doctors: doctor._id },
            { $pull: { doctors: doctor._id } }
        )
        res.status(200).json(doctor)
    } catch (error) {
        res.status(500).json({ message: "Not Delete" })
    }
}