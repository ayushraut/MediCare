import { useState } from "react";
import api from "../api/axios";
import PatientSearchForm from "../components/patients/PatientSearchForm";
import PatientList from "../components/patients/PatientList";
import AddPatientForm from "../components/patients/AddPatientForm";
import MedicationForm from "../components/patients/MedicationForm";
import MedicationList from "../components/patients/MedicationList";

const PatientPage = () => {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [medications, setMedications] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (values) => {
    try {
      // empty values kadhun taka
      const params = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ""));
      const res = await api.get("/patients/search", { params });
      setPatients(res.data);
      setSearched(true);
      setSelectedPatient(null);
      setMedications([]);
      setShowAdd(false);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchMedications = async (patientId) => {
    try {
      const res = await api.get(`/patient/${patientId}/medications`);
      setMedications(res.data);
    } catch (error) {
      console.log(error);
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
      <h1>Hospital Management</h1>

      {showAdd ? (
        <AddPatientForm onSuccess={handlePatientAdded} onCancel={() => setShowAdd(false)} />
      ) : (
        <PatientSearchForm onSearch={handleSearch} onAddClick={() => setShowAdd(true)} />
      )}

      {searched && !showAdd && (
        <div>
          <h3>Patients</h3>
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
          <h3>Medications</h3>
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
