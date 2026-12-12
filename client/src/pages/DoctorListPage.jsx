import { useState } from "react";
import { Link } from "react-router-dom";
import { getDoctors, deleteDoctor } from "../api/doctorApi";
import DoctorSearchForm from "../components/doctors/DoctorSearchForm";
import BackButton from "../components/common/BackButton";
import AppModal from "../components/common/AppModal";

const DoctorListPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [filters, setFilters] = useState({});
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [doctorToDelete, setDoctorToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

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

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await deleteDoctor(doctorToDelete._id);
      setDoctors((prev) => prev.filter((doctor) => doctor._id !== doctorToDelete._id));
      setDoctorToDelete(null);
    } catch {
      setDoctorToDelete(null);
      setDeleteError("Could not delete doctor");
    } finally {
      setDeleting(false);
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
    <div>
      <div className="mb-3">
        <BackButton to="/">Back to Home</BackButton>
      </div>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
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
          {filtered.length === 0 ? (
            <div className="card-body text-center text-muted py-4">No doctors found</div>
          ) : (
            <div>
              <div className="d-md-none p-3">
                {filtered.map((doctor) => (
                  <article className="card border mb-3" key={doctor._id}>
                    <div className="card-body">
                      <h5 className="mb-1">Dr. {doctor.drName} {doctor.drSurname}</h5>
                      <div className="small text-muted text-break mb-3">
                        <div>{doctor.drMobile}</div>
                        <div>{doctor.drEmail}</div>
                      </div>
                      <div className="d-flex gap-2">
                        <Link
                          to={`/doctors/edit/${doctor._id}`}
                          className="btn btn-sm btn-outline-primary flex-fill"
                          aria-label={`Edit Dr. ${doctor.drName} ${doctor.drSurname}`}
                        >
                          <i className="bi bi-pencil me-1"></i>Edit
                        </Link>
                        <button
                          className="btn btn-sm btn-outline-danger flex-fill"
                          onClick={() => setDoctorToDelete(doctor)}
                          aria-label={`Delete Dr. ${doctor.drName} ${doctor.drSurname}`}
                        >
                          <i className="bi bi-trash me-1"></i>Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div className="d-none d-md-block table-responsive">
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
                            onClick={() => setDoctorToDelete(doctor)}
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
            </div>
          )}
        </div>
      )}
      {doctorToDelete && (
        <AppModal
          title="Delete Doctor"
          message={`Dr. ${doctorToDelete.drName} ${doctorToDelete.drSurname}`}
          details="This doctor will be permanently deleted. This action cannot be undone."
          confirmText="Delete Doctor"
          loading={deleting}
          onConfirm={handleDelete}
          onCancel={() => setDoctorToDelete(null)}
        />
      )}
      {deleteError && (
        <AppModal
          variant="alert"
          title="Unable to delete doctor"
          message={deleteError}
          onClose={() => setDeleteError("")}
        />
      )}
    </div>
  );
}

export default DoctorListPage;
