import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDoctors, deleteDoctor } from "../api/doctorApi";

export default function DoctorListPage() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      const res = await getDoctors();
      setDoctors(res.data);
    } catch {
      setError("Could not load doctors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this doctor?")) return; // swap with your ConfirmModal if you like
    try {
      await deleteDoctor(id);
      setDoctors((prev) => prev.filter((d) => d._id !== id));
    } catch {
      setError("Could not delete doctor");
    }
  };

  const filtered = doctors.filter((d) =>
    `${d.drName} ${d.drSurname} ${d.drMobile} ${d.drEmail}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="card">
      <div className="card-body p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h4 className="mb-0">Doctors</h4>
          <Link to="/doctors/add" className="btn btn-primary">
            <i className="bi bi-plus-lg me-1"></i> Add Doctor
          </Link>
        </div>

        <input
          className="form-control mb-3"
          placeholder="Search by name, mobile or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {error && <div className="alert alert-danger">{error}</div>}

        {loading ? (
          <p>Loading...</p>
        ) : filtered.length === 0 ? (
          <p className="text-muted">No doctors found.</p>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Mobile</th>
                  <th>Email</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d._id}>
                    <td>Dr. {d.drName} {d.drSurname}</td>
                    <td>{d.drMobile}</td>
                    <td>{d.drEmail}</td>
                    <td className="text-end">
                      <Link
                        to={`/doctors/edit/${d._id}`}
                        className="btn btn-sm btn-outline-primary me-2"
                      >
                        <i className="bi bi-pencil"></i>
                      </Link>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(d._id)}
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
  );
}