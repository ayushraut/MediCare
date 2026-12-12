import { useNavigate } from "react-router-dom";
import AddPatientForm from "../components/patients/AddPatientForm";
import BackButton from "../components/common/BackButton";
import useTranslation from "../hooks/useTranslation";

const AddPatientPage = () => {
    const navigate = useNavigate();
    const { t } = useTranslation("patients");

    return (
        <div className="row justify-content-center">
            <div className="col-lg-8">
                <div className="mb-3">
                    <BackButton to="/patients">{t("detail.backToSearch")}</BackButton>
                </div>

                <div className="card">
                    <div className="card-body p-3 p-md-4">
                        <h3 className="mb-4">
                           {t("search.addPatient")}
                        </h3>
                        <AddPatientForm
                            onSuccess={(patient) => navigate(`/patients/${patient._id}`)}
                            onCancel={() => navigate(-1)}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AddPatientPage;
