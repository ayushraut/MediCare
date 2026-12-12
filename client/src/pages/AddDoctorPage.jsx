import { useNavigate } from "react-router-dom";
import DoctorForm from "../components/doctors/DoctorForm";
import BackButton from "../components/common/BackButton";
import useDoctorApi from "../hooks/useDoctorApi";
import useTranslation from "../hooks/useTranslation";
import useSnackbar from "../hooks/useSnackbar";

const AddDoctorPage = () => {
  const { createDoctor, creatingDoctor, createError } = useDoctorApi();
  const { t } = useTranslation("doctors");
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    try {
      await createDoctor(data);
      showSnackbar(t("doctorAdded"));
      navigate("/doctors");
    } catch {
      // The API hook stores the request error for display.
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <div className="mb-3">
          <BackButton to="/doctors">{t("createBack")}</BackButton>
        </div>

        <div className="card">
          <div className="card-body p-3 p-md-4">
            <h3 className="mb-4">{t("createTitle")}</h3>
            {createError && <div className="alert alert-danger">{createError}</div>}
            <DoctorForm onSubmit={handleSubmit} loading={creatingDoctor} submitText={t("createSubmit")} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddDoctorPage;
