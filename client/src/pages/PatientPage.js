import { useState } from "react";
import PatientSearchForm from "../components/patients/PatientSearchForm";
import PatientList from "../components/patients/PatientList";
import AddPatientForm from "../components/patients/AddPatientForm";
import MedicationForm from "../components/patients/MedicationForm";
import MedicationList from "../components/patients/MedicationList";
import usePatientApi from "../hooks/usePatientApi";
import useTranslation from "../hooks/useTranslation";
import useSnackbar from "../hooks/useSnackbar";

const PatientPage = () => {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [medications, setMedications] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const { searchPatients, getPatientMedications } = usePatientApi();
  const { t } = useTranslation("patients");
  const { showSnackbar } = useSnackbar();

  const handleSearch = async (values) => {
    try {
      // empty values kadhun taka
      const params = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ""));
      const result = await searchPatients(params);
      setPatients(result.patients);
      setSearched(true);
      setSelectedPatient(null);
      setMedications([]);
      setShowAdd(false);
      setError("");
      showSnackbar(t("patientSearchResultsReady"));
    } catch (requestError) {
      setError(requestError.response?.data?.message || t("legacySearchFailed"));
    }
  };

  const fetchMedications = async (patientId) => {
    try {
      const result = await getPatientMedications(patientId);
      setMedications(result);
      setError("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || t("legacyMedicationsLoadFailed"));
    }
  };

  const handleSelect = (patient) => {
    setSelectedPatient(patient);
    fetchMedications(patient._id);
  };

  const handlePatientAdded = (newPatient) => {
    setShowAdd(false);
    setPatients([newPatient]);        // navin patient list madhe dakhva
    setSearched(true);
    handleSelect(newPatient);         // ani lagech select kara
  };

  return (
    <div style={{ maxWidth: 900, margin: "20px auto", padding: 16 }}>
      <h1>{t("legacyTitle")}</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      {showAdd ? (
        <AddPatientForm onSuccess={handlePatientAdded} onCancel={() => setShowAdd(false)} />
      ) : (
        <PatientSearchForm onSearch={handleSearch} onAddClick={() => setShowAdd(true)} />
      )}

      {searched && !showAdd && (
        <div>
          <h3>{t("legacyPatients")}</h3>
          <PatientList
            patients={patients}
            selectedId={selectedPatient?._id}
            onSelect={handleSelect}
          />
        </div>
      )}

      {selectedPatient && !showAdd && (
        <div style={{ marginTop: 24 }}>
          <MedicationForm
            patient={selectedPatient}
            onAdded={() => fetchMedications(selectedPatient._id)}
          />
          <h3>{t("legacyMedications")}</h3>
          <MedicationList
            medications={medications}
            onDeleted={() => fetchMedications(selectedPatient._id)}
          />
        </div>
      )}
    </div>
  );
}

export default PatientPage;
