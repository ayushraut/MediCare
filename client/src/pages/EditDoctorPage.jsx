import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DoctorForm from "../components/doctors/DoctorForm";
import BackButton from "../components/common/BackButton";
import { getDoctorById, updateDoctor } from "../api/doctorApi";

const EditDoctorPage = () => {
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
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <div className="mb-3">
          <BackButton to="/doctors">Back to Doctors</BackButton>
        </div>

        <div className="card">
          <div className="card-body p-4">
            <h3 className="mb-4">Update Doctor</h3>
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
      </div>
    </div>
  );
}

export default EditDoctorPage;
