import { useEffect, useState } from "react";
import { useFormik } from "formik";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import PatientHeader from "../components/patients/PatientHeader";
import MedicationForm from "../components/patients/MedicationForm";
import MedicationList from "../components/patients/MedicationList";
import BackButton from "../components/common/BackButton";
import AppModal from "../components/common/AppModal";
import InputField from "../components/common/InputField";
import SelectField from "../components/common/SelectField";
import WardAdmissionPanel from "../components/wards/WardAdmissionPanel";
import AppointmentBookingPanel from "../components/appointments/AppointmentBookingPanel";
import useDoctorApi from "../hooks/useDoctorApi";
import usePatientApi from "../hooks/usePatientApi";
import useTranslation from "../hooks/useTranslation";
import { getPatientSexLabel } from "../components/patients/data/patientOptions";

const PatientDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation("patients");

  const [patient, setPatient] = useState(null);
  const [medications, setMedications] = useState([]);
  const [tab, setTab] = useState(location.state?.tab === "doctors" ? "doctors" : "medications");
  const [error, setError] = useState("");
  const [doctorError, setDoctorError] = useState("");

  const [showDelete, setShowDelete] = useState(false);
  const { fetchDoctors, doctors, loadError: doctorsLoadError } = useDoctorApi();
  const {
    getPatient,
    getPatientMedications,
    deletePatient,
    deletingPatient,
    deletePatientError,
    clearDeletePatientError,
    addDoctorToPatient,
    addingDoctor,
    removeDoctorFromPatient,
    removingDoctor,
  } = usePatientApi();
  const savingDoctor = addingDoctor || removingDoctor;

  const fetchMedications = async () => {
    const result = await getPatientMedications(id);
    setMedications(result);
  };

  useEffect(() => {
    const load = async () => {
      try {
        const patientResult = await getPatient(id);
        setPatient(patientResult);
        await fetchMedications();
      } catch (err) {
        setError(err.response?.data?.message || t("detail.loadFailed"));
        return;
      }

      try {
        await fetchDoctors();
      } catch (err) {
        setDoctorError(err.response?.data?.message || t("detail.doctorsLoadFailed"));
      }
    };
    load();
    // eslint-disable-next-line
  }, [id]);

  const doctorAssignmentForm = useFormik({
    initialValues: {
      selectedDoctor: "",
      emergencyCase: false,
    },
    onSubmit: async (values, { resetForm }) => {
      if (!values.selectedDoctor || !values.emergencyCase) return;
      try {
        setDoctorError("");
        const updatedPatient = await addDoctorToPatient(id, values.selectedDoctor, values.emergencyCase);
        setPatient(updatedPatient);
        resetForm();
      } catch (err) {
        setDoctorError(err.response?.data?.message || t("detail.assignDoctorFailed"));
      }
    },
  });

  const handleRemoveDoctor = async (doctorId) => {
    try {
      setDoctorError("");
      const updatedPatient = await removeDoctorFromPatient(id, doctorId);
      setPatient(updatedPatient);
    } catch (err) {
      setDoctorError(err.response?.data?.message || t("detail.removeDoctorFailed"));
    }
  };

  const handleDeletePatient = async () => {
    try {
      await deletePatient(id);
      navigate("/patients", { replace: true });
    } catch {
      setShowDelete(false);
    }
  };

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!patient) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  const assignedDoctors = (patient.doctors || []).filter(Boolean);
  const tabs = [
    { key: "overview", label: t("detail.overview"), icon: "bi-person-vcard" },
    { key: "doctors", label: t("detail.doctorsTab", { count: assignedDoctors.length }), icon: "bi-person-plus" },
    { key: "appointments", label: t("detail.appointmentsTab"), icon: "bi-calendar-check" },
    { key: "ward", label: t("detail.wardTab"), icon: "bi-hospital" },
    { key: "medications", label: t("detail.medicationsTab", { count: medications.length }), icon: "bi-capsule" },
    { key: "add", label: t("detail.addMedicationTab"), icon: "bi-plus-circle" },
  ];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <BackButton to="/patients">{t("detail.backToSearch")}</BackButton>

        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn-outline-brand btn-sm" onClick={() => setTab("doctors")}>
            <i className="bi bi-person-plus me-1"></i>{t("detail.emergencyDoctor")}
          </button>
          <button className="btn btn-outline-danger btn-sm" onClick={() => setShowDelete(true)}>
            <i className="bi bi-heartbreak me-1"></i>{t("detail.removePatient")}
          </button>
        </div>
      </div>

      <PatientHeader patient={patient} />

      <ul className="nav nav-pills mb-3 gap-1">
        {tabs.map((t) => (
          <li className="nav-item" key={t.key}>
            <button
              className={`nav-link ${tab === t.key ? "active" : ""}`}
              onClick={() => setTab(t.key)}
            >
              <i className={`bi ${t.icon} me-1`}></i>{t.label}
            </button>
          </li>
        ))}
      </ul>

      <div className="card fade-in" key={tab}>
        <div className="card-body">
          {tab === "overview" && (
            <div className="row g-3">
              <div className="col-md-6"><strong>{t("detail.barcode")}</strong> {patient.barcode}</div>
              <div className="col-md-6">
                <strong>{t("detail.sex")}</strong> {getPatientSexLabel(patient.sex, t)}
              </div>
              <div className="col-md-6">
                <strong>{t("detail.birthDate")}</strong> {new Date(patient.birthDate).toLocaleDateString()}
              </div>
              <div className="col-md-6"><strong>{t("detail.mobile")}</strong> {patient.mobile}</div>
              <div className="col-md-6">
                <strong>{t("detail.registered")}</strong> {new Date(patient.createdAt).toLocaleDateString()}
              </div>
            </div>
          )}

          {tab === "doctors" && (
            <section aria-label={t("detail.assignedDoctors")}>
              <h5 className="mb-3">{t("detail.assignedDoctors")}</h5>
              {(doctorError || doctorsLoadError) && (
                <div className="alert alert-danger">{doctorError || doctorsLoadError}</div>
              )}
              <InputField
                type="checkbox"
                className="mb-3"
                labelClassName="form-check-label fw-semibold"
                label={t("detail.emergencyCase")}
                name="emergencyCase"
                id="emergency-case"
                value={doctorAssignmentForm.values.emergencyCase}
                onChange={(event) => {
                  doctorAssignmentForm.handleChange(event);
                  doctorAssignmentForm.setFieldValue("selectedDoctor", "");
                }}
                onBlur={doctorAssignmentForm.handleBlur}
                error={doctorAssignmentForm.errors.emergencyCase}
                touched={doctorAssignmentForm.touched.emergencyCase}
                disabled={savingDoctor}
              />
              {doctorAssignmentForm.values.emergencyCase ? (
                <form
                  className="doctor-assignment-form d-flex flex-column flex-sm-row gap-2 mb-4"
                  onSubmit={doctorAssignmentForm.handleSubmit}
                >
                  <SelectField
                    className="flex-grow-1 mb-0"
                    selectClassName="doctor-assignment-select"
                    name="selectedDoctor"
                    aria-label={t("detail.selectDoctor")}
                    placeholder={t("detail.selectDoctor")}
                    value={doctorAssignmentForm.values.selectedDoctor}
                    onChange={doctorAssignmentForm.handleChange}
                    onBlur={doctorAssignmentForm.handleBlur}
                    error={doctorAssignmentForm.errors.selectedDoctor}
                    touched={doctorAssignmentForm.touched.selectedDoctor}
                    options={doctors
                      .filter((doctor) => !assignedDoctors.some((assigned) => assigned._id === doctor._id))
                      .map((doctor) => ({
                        value: doctor._id,
                        label: t("detail.doctorOption", { name: `${doctor.drName} ${doctor.drSurname}` }),
                      }))}
                    disabled={savingDoctor}
                    required
                  />
                  <button className="btn btn-brand doctor-assignment-submit" type="submit" disabled={!doctorAssignmentForm.values.selectedDoctor || savingDoctor}>
                    {savingDoctor ? t("detail.saving") : t("detail.assignEmergencyDoctor")}
                  </button>
                </form>
              ) : (
                <p className="text-muted mb-4">
                  {t("detail.nonEmergencyInfo")}
                </p>
              )}

              {assignedDoctors.length ? (
                <ul className="list-group">
                  {assignedDoctors.map((doctor) => (
                    <li className="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2" key={doctor._id}>
                      <span className="doctor-assigned-name">
                        <strong>{t("detail.doctorOption", { name: `${doctor.drName} ${doctor.drSurname}` })}</strong>
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        disabled={savingDoctor}
                        onClick={() => handleRemoveDoctor(doctor._id)}
                        aria-label={t("detail.removeDoctorAria", {
                          name: `${doctor.drName} ${doctor.drSurname}`,
                        })}
                      >
                        {t("detail.removeDoctor")}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted mb-0">{t("detail.noDoctorsAssigned")}</p>
              )}
            </section>
          )}

          {tab === "ward" && <WardAdmissionPanel patient={patient} />}

          {tab === "appointments" && <AppointmentBookingPanel patientId={patient._id} />}

          {tab === "medications" && (
            <MedicationList medications={medications} onDeleted={fetchMedications} />
          )}

          {tab === "add" && (
            <MedicationForm
              patient={patient}
              onAdded={async () => {
                await fetchMedications();
                setTab("medications");
              }}
            />
          )}
        </div>
      </div>

      {showDelete && (
        <AppModal
          title={t("detail.removePatientTitle")}
          message={`${patient.givenName} ${patient.familyName} (${patient.barcode})`}
          details={t("detail.removePatientDetails")}
          confirmText={t("detail.confirmRemovePatient")}
          loading={deletingPatient}
          onConfirm={handleDeletePatient}
          onCancel={() => setShowDelete(false)}
        />
      )}
      {deletePatientError && (
        <AppModal
          variant="alert"
          title={t("detail.removePatientFailedTitle")}
          message={deletePatientError}
          onClose={() => {
            clearDeletePatientError();
            setShowDelete(false);
          }}
        />
      )}
    </div>
  );
}

export default PatientDetailPage;
