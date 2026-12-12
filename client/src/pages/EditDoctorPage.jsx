import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DoctorForm from "../components/doctors/DoctorForm";
import BackButton from "../components/common/BackButton";
import useDoctorApi from "../hooks/useDoctorApi";
import useTranslation from "../hooks/useTranslation";
import useSnackbar from "../hooks/useSnackbar";

const EditDoctorPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation("doctors");
  const { showSnackbar } = useSnackbar();
  const [doctor, setDoctor] = useState(null);
  const {
    getDoctorById,
    updateDoctor,
    loadingDoctor,
    doctorError,
    updatingDoctor,
    updateError,
  } = useDoctorApi();

  useEffect(() => {
    const loadDoctor = async () => {
      try {
        setDoctor(await getDoctorById(id));
      } catch {
        // The API hook stores the request error for display.
      }
    };

    loadDoctor();
  }, [getDoctorById, id]);

  const handleSubmit = async (data) => {
    try {
      await updateDoctor(id, data);
      showSnackbar(t("doctorUpdated"));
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
          <div className="card-body p-4">
            <h3 className="mb-4">{t("editTitle")}</h3>
            {(doctorError || updateError) && (
              <div className="alert alert-danger">{updateError || doctorError}</div>
            )}
            {loadingDoctor && <div className="spinner-border text-primary" role="status" />}
            {doctor && (
              <DoctorForm
                initialData={doctor}
                onSubmit={handleSubmit}
                loading={updatingDoctor}
                submitText={t("editSubmit")}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EditDoctorPage;
