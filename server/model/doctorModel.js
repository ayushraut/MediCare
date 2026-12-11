import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema({
    drName:String,
    drSurname:String,
    drMobile:String,
    drEmail:String,
})

const Doctor = mongoose.model("Doctor",doctorSchema)

export default Doctor;