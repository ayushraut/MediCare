import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema({
    drName:String,
    drSurname:String,
    drMobile:String,
    drEmail:String,
})

const doctor = mongoose.model("Doctor",doctorSchema)

export default doctorSchema