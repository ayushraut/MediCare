import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DoctorForm from "../Components/DoctorForm";
import { getDoctorById, updateDoctor } from "../api/doctorApi";

export default function EditDoctorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getDoctorById(id)
      .then((res) => setDoctor(res.data))
      .catch(() => setError("Doctor not found"));
  }, [id]);

  const handleSubmit = async (data) => {
    try {
      setLoading(true);
      setError("");
      await updateDoctor(id, data);
      navigate("/doctors");
    } catch (err) {
      setError(err.response?.data?.message || "Could not update doctor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-body p-4">
        <h4 className="mb-4">Update Doctor</h4>
        {error && <div className="alert alert-danger">{error}</div>}
        {doctor && (
          <DoctorForm
            initialData={doctor}
            onSubmit={handleSubmit}
            loading={loading}
            submitText="Save Changes"
          />
        )}
      </div>
    </div>
  );
}