import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DoctorForm from "../Components/DoctorForm";
import { createDoctor } from "../api/doctorApi";

export default function AddDoctorPage() {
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
    <div className="card">
      <div className="card-body p-4">
        <h4 className="mb-4">Add Doctor</h4>
        {error && <div className="alert alert-danger">{error}</div>}
        <DoctorForm onSubmit={handleSubmit} loading={loading} submitText="Add Doctor" />
      </div>
    </div>
  );
}