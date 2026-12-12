import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DoctorForm from "../components/doctors/DoctorForm";
import BackButton from "../components/common/BackButton";
import { createDoctor } from "../api/doctorApi";

const AddDoctorPage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    try {
      setLoading(true);
      setError("");
      await createDoctor(data);
      navigate("/doctors");
    } catch (err) {
      setError(err.response?.data?.message || "Could not add doctor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <div className="mb-3">
          <BackButton to="/doctors">Back to Doctors</BackButton>
        </div>

        <div className="card">
          <div className="card-body p-3 p-md-4">
            <h3 className="mb-4">Add Doctor</h3>
            {error && <div className="alert alert-danger">{error}</div>}
            <DoctorForm onSubmit={handleSubmit} loading={loading} submitText="Add Doctor" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddDoctorPage;
