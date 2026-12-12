import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createWard, deleteWard, getWards } from "../api/wardApi";
import AppModal from "../components/common/AppModal";

const initialForm = { name: "", wardType: "General", floor: "", bedCount: "10" };
const wardTypes = ["General", "ICU", "Maternity", "Pediatric", "Emergency", "Other"];

export default function WardPage() {
  const [wards, setWards] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingWard, setDeletingWard] = useState("");
  const [wardToDelete, setWardToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [error, setError] = useState("");

  const loadWards = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getWards();
      setWards(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load wards");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWards();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError("");
      await createWard({ ...form, bedCount: Number(form.bedCount) });
      setForm(initialForm);
      await loadWards();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to create ward");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteWard = async (ward) => {
    try {
      setDeletingWard(ward._id);
      setError("");
      await deleteWard(ward._id);
      setWardToDelete(null);
      await loadWards();
    } catch (requestError) {
      setWardToDelete(null);
      setDeleteError(requestError.response?.data?.message || "Failed to delete ward");
    } finally {
      setDeletingWard("");
    }
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h3 className="mb-1">Wards &amp; Beds</h3>
          <p className="text-muted mb-0">Manage ward capacity and view current patient locations.</p>
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <section className="card mb-4" aria-label="Create ward">
        <div className="card-body">
          <h5 className="mb-3">Create a ward</h5>
          <form onSubmit={handleSubmit}>
            <div className="row g-3 align-items-end">
              <div className="col-md-3">
                <label className="form-label" htmlFor="ward-name">Ward name</label>
                <input
                  id="ward-name"
                  className="form-control"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  required
                />
              </div>
              <div className="col-md-3">
                <label className="form-label" htmlFor="ward-type">Ward type</label>
                <select
                  id="ward-type"
                  className="form-select"
                  value={form.wardType}
                  onChange={(event) => setForm({ ...form, wardType: event.target.value })}
                >
                  {wardTypes.map((type) => <option key={type}>{type}</option>)}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label" htmlFor="ward-floor">Floor / location</label>
                <input
                  id="ward-floor"
                  className="form-control"
                  value={form.floor}
                  onChange={(event) => setForm({ ...form, floor: event.target.value })}
                  required
                />
              </div>
              <div className="col-md-2">
                <label className="form-label" htmlFor="ward-beds">Number of beds</label>
                <input
                  id="ward-beds"
                  className="form-control"
                  type="number"
                  min="1"
                  max="200"
                  value={form.bedCount}
                  onChange={(event) => setForm({ ...form, bedCount: event.target.value })}
                  required
                />
              </div>
              <div className="col-md-2">
                <button className="btn btn-brand w-100" type="submit" disabled={saving}>
                  {saving ? "Creating..." : "Create Ward"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {loading ? (
        <div className="text-center py-4"><div className="spinner-border text-primary" /></div>
      ) : wards.length === 0 ? (
        <div className="card"><div className="card-body text-muted">No wards yet. Create a ward to add beds.</div></div>
      ) : (
        <div className="row g-3">
          {wards.map((ward) => {
            const occupied = ward.beds.filter((bed) => bed.admission).length;
            return (
              <div className="col-12" key={ward._id}>
                <section className="card">
                  <div className="card-body">
                    <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                      <div>
                        <h5 className="mb-1">{ward.name}</h5>
                        <span className="text-muted">{ward.wardType} · {ward.floor}</span>
                      </div>
                      <div className="d-flex flex-wrap align-items-center gap-2">
                        <span className="badge text-bg-light border">
                          {occupied} / {ward.beds.length} occupied · {ward.beds.length - occupied} available
                        </span>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setWardToDelete(ward)}
                          disabled={occupied > 0 || deletingWard === ward._id}
                          title={occupied > 0 ? "Discharge all patients before deleting this ward" : "Delete empty ward"}
                        >
                          {deletingWard === ward._id ? "Deleting..." : "Delete Ward"}
                        </button>
                      </div>
                    </div>
                    <div className="row g-2">
                      {ward.beds.map((bed) => (
                        <div className="col-sm-6 col-lg-4 col-xl-3" key={bed._id}>
                          <div className={`border rounded p-3 h-100 ${bed.admission ? "border-warning-subtle bg-warning-subtle" : "bg-light"}`}>
                            <div className="d-flex justify-content-between gap-2">
                              <strong>{bed.bedNumber}</strong>
                              <span className={`badge ${bed.admission ? "text-bg-warning" : "text-bg-success"}`}>
                                {bed.admission ? "Occupied" : "Available"}
                              </span>
                            </div>
                            {bed.admission?.patient ? (
                              <Link className="d-block mt-2" to={`/patients/${bed.admission.patient._id}`}>
                                {bed.admission.patient.givenName} {bed.admission.patient.familyName}
                                <small className="d-block text-muted">{bed.admission.patient.barcode}</small>
                              </Link>
                            ) : (
                              <small className="d-block mt-2 text-muted">No patient assigned</small>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              </div>
            );
          })}
        </div>
      )}
      {wardToDelete && (
        <AppModal
          title="Delete Ward"
          message={wardToDelete.name}
          details="This ward and its beds will be permanently deleted. Only empty wards can be deleted."
          confirmText="Delete Ward"
          loading={deletingWard === wardToDelete._id}
          onConfirm={() => handleDeleteWard(wardToDelete)}
          onCancel={() => setWardToDelete(null)}
        />
      )}
      {deleteError && (
        <AppModal
          variant="alert"
          title="Unable to delete ward"
          message={deleteError}
          onClose={() => setDeleteError("")}
        />
      )}
    </>
  );
}
