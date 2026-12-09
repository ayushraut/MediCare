import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import PatientHeader from "../Components/PatientHeader";
import MedicationForm from "../Components/MedicationForm";
import MedicationList from "../Components/MedicationList";
import DeletePatientModal from "../Components/DeletePatientModal";
import BackButton from "../Components/BackButton";

export default function PatientDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [medications, setMedications] = useState([]);
  const [tab, setTab] = useState("medications");
  const [error, setError] = useState("");

  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchMedications = async () => {
    const res = await api.get(`/patient/${id}/medications`);
    setMedications(res.data);
  };

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/patient/${id}`);
        setPatient(res.data);
        await fetchMedications();
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load patient");
      }
    };
    load();
    // eslint-disable-next-line
  }, [id]);

  const handleDeletePatient = async () => {
    try {
      setDeleting(true);
      await api.delete(`/patient/${id}`);
      navigate("/patients", { replace: true });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to remove patient");
      setDeleting(false);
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

  const tabs = [
    { key: "overview", label: "Overview", icon: "bi-person-vcard" },
    { key: "medications", label: `Medications (${medications.length})`, icon: "bi-capsule" },
    { key: "add", label: "Add Medication", icon: "bi-plus-circle" },
  ];

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <BackButton to="/patients">Back to Search</BackButton>

        <button className="btn btn-outline-danger btn-sm" onClick={() => setShowDelete(true)}>
          <i className="bi bi-heartbreak me-1"></i>Death Patient
        </button>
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
              <div className="col-md-6"><strong>Barcode:</strong> {patient.barcode}</div>
              <div className="col-md-6"><strong>Sex:</strong> {patient.sex}</div>
              <div className="col-md-6">
                <strong>Born Date:</strong> {new Date(patient.birthDate).toLocaleDateString()}
              </div>
              <div className="col-md-6"><strong>Mobile:</strong> {patient.mobile}</div>
              <div className="col-md-6">
                <strong>Registered:</strong> {new Date(patient.createdAt).toLocaleDateString()}
              </div>
            </div>
          )}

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
        <DeletePatientModal
          patient={patient}
          loading={deleting}
          onConfirm={handleDeletePatient}
          onCancel={() => setShowDelete(false)}
        />
      )}
    </>
  );
}