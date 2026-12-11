import { useState } from "react";
import { Link } from "react-router-dom";
import { getDoctors, deleteDoctor } from "../api/doctorApi";
import DoctorSearchForm from "../Components/DoctorSearchForm";
import BackButton from "../Components/BackButton";

export default function DoctorListPage() {
  const [doctors, setDoctors] = useState([]);
  const [filters, setFilters] = useState({});
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (values) => {
    try {
      setLoading(true);
      setError("");
      const res = await getDoctors();
      setDoctors(res.data);
      setFilters(values);
      setSearched(true);
    } catch {
      setError("Could not load doctors");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this doctor?")) return; // swap with your ConfirmModal if you like
    try {
      await deleteDoctor(id);
      setDoctors((prev) => prev.filter((d) => d._id !== id));
    } catch {
      setError("Could not delete doctor");
    }
  };

  const filtered = doctors.filter((doctor) =>
    Object.entries(filters).every(([field, value]) => {
      const query = String(value ?? "").trim().toLowerCase();
      const doctorValue = String(doctor[field] ?? "").toLowerCase();
      return !query || doctorValue.includes(query);
    })
  );

  const handleClear = () => {
    setDoctors([]);
    setFilters({});
    setSearched(false);
    setError("");
  };

  return (
    <>
      <div className="mb-3">
        <BackButton to="/">Back to Home</BackButton>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Search Doctor</h3>
        <Link to="/doctors/add" className="btn btn-outline-brand">
          <i className="bi bi-person-plus me-1"></i>Add Doctor
        </Link>
      </div>

      <div className="card mb-4">
        <div className="card-body">
          <DoctorSearchForm
            onSearch={handleSearch}
            onClear={handleClear}
          />
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading && (
        <div className="text-center py-4">
          <div className="spinner-border text-primary"></div>
        </div>
      )}

      {searched && !loading && (
        <div className="card fade-in">
          <div className="card-body p-0">
            {filtered.length === 0 ? (
              <div className="text-center text-muted py-4">No doctors found</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>First Name</th>
                      <th>Surname</th>
                      <th>Mobile</th>
                      <th>Email</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((doctor) => (
                      <tr key={doctor._id}>
                        <td>Dr. {doctor.drName}</td>
                        <td>{doctor.drSurname}</td>
                        <td>{doctor.drMobile}</td>
                        <td>{doctor.drEmail}</td>
                        <td className="text-end">
                          <Link
                            to={`/doctors/edit/${doctor._id}`}
                            className="btn btn-sm btn-outline-primary me-2"
                            aria-label={`Edit Dr. ${doctor.drName} ${doctor.drSurname}`}
                          >
                            <i className="bi bi-pencil"></i>
                          </Link>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(doctor._id)}
                            aria-label={`Delete Dr. ${doctor.drName} ${doctor.drSurname}`}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}