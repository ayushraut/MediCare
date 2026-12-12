import { useState } from "react";
import api from "../../api/axios";
import Pagination from "../common/Pagination";
import AppModal from "../common/AppModal";

const LIMIT = 10;

const MedicationList = ({ medications, onDeleted }) => {
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null); // delete karaychi medication
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const total = medications.length;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  // delete kelyavar last page rikama zala tar mage ja
  const currentPage = Math.min(page, totalPages);

  const pageItems = medications.slice((currentPage - 1) * LIMIT, currentPage * LIMIT);

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await api.delete(`/medication/${toDelete._id}`);
      setToDelete(null);
      onDeleted();
    } catch (err) {
      setToDelete(null);
      setDeleteError(err.response?.data?.message || "Failed to delete medication");
    } finally {
      setDeleting(false);
    }
  };

  if (!total) {
    return (
      <div className="text-center text-muted py-4">
        <i className="bi bi-capsule fs-2 d-block mb-2"></i>
        No medications added yet
      </div>
    );
  }

  const isActive = (m) => !m.endDate || new Date(m.endDate) >= new Date();

  return (
    <div>
      <div className="d-md-none">
        {pageItems.map((medication) => (
          <article className="card border mb-3" key={medication._id}>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                <h5 className="mb-0 text-break">{medication.medicineName}</h5>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger flex-shrink-0"
                  aria-label={`Delete ${medication.medicineName}`}
                  onClick={() => setToDelete(medication)}
                >
                  <i className="bi bi-trash"></i>
                </button>
              </div>
              <div className="small">
                <div><strong>Dosage:</strong> {medication.dosage}</div>
                <div><strong>Frequency:</strong> {medication.frequency}</div>
                <div><strong>Start:</strong> {new Date(medication.startDate).toLocaleDateString()}</div>
                <div><strong>End:</strong> {medication.endDate ? new Date(medication.endDate).toLocaleDateString() : "-"}</div>
                <div className="mt-2">
                  <strong className="me-1">Status:</strong>
                  <span className={`badge ${isActive(medication) ? "text-bg-success" : "text-bg-secondary"}`}>
                    {isActive(medication) ? "Active" : "Completed"}
                  </span>
                </div>
                {medication.notes && (
                  <div className="mt-2 text-break"><strong>Notes:</strong> {medication.notes}</div>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="d-none d-md-block table-responsive">
        <table className="table align-middle mb-0">
          <thead>
            <tr>
              <th>Medicine</th><th>Dosage</th><th>Frequency</th>
              <th>Start</th><th>End</th><th>Status</th><th>Notes</th><th></th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((m) => (
              <tr key={m._id}>
                <td className="fw-semibold">{m.medicineName}</td>
                <td>{m.dosage}</td>
                <td>{m.frequency}</td>
                <td>{new Date(m.startDate).toLocaleDateString()}</td>
                <td>{m.endDate ? new Date(m.endDate).toLocaleDateString() : "-"}</td>
                <td>
                  <span className={`badge ${isActive(m) ? "text-bg-success" : "text-bg-secondary"}`}>
                    {isActive(m) ? "Active" : "Completed"}
                  </span>
                </td>
                <td>{m.notes || "-"}</td>
                <td className="text-end">
                  <button className="btn btn-sm btn-outline-danger" onClick={() => setToDelete(m)}>
                    <i className="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        page={currentPage}
        totalPages={totalPages}
        total={total}
        limit={LIMIT}
        onPageChange={setPage}
      />

      {toDelete && (
        <AppModal
          title="Delete Medication"
          message={`${toDelete.medicineName} (${toDelete.dosage})`}
          details="This medication will be permanently deleted from the database. This action cannot be undone."
          confirmText="Yes, Delete"
          loading={deleting}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
      {deleteError && (
        <AppModal
          variant="alert"
          title="Unable to delete medication"
          message={deleteError}
          onClose={() => setDeleteError("")}
        />
      )}
    </div>
  );
}

export default MedicationList;
