import { useNavigate } from "react-router-dom";
import DoctorForm from "../components/doctors/DoctorForm";
import BackButton from "../components/common/BackButton";
import useDoctorApi from "../hooks/useDoctorApi";

const AddDoctorPage = () => {
  const { createDoctor, creatingDoctor, createError } = useDoctorApi();
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    try {
      await createDoctor(data);
      navigate("/doctors");
    } catch {
      // The API hook stores the request error for display.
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
            {createError && <div className="alert alert-danger">{createError}</div>}
            <DoctorForm onSubmit={handleSubmit} loading={creatingDoctor} submitText="Add Doctor" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddDoctorPage;
