import { useState } from "react";
import api from "../api/axios";
import Pagination from "../Components/Pagination.jsx";
import ConfirmModal from "../Components/ConfirmModal.jsx";

const LIMIT = 10;

export default function MedicationList({ medications, onDeleted }) {
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null); // delete karaychi medication
  const [deleting, setDeleting] = useState(false);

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
      alert(err.response?.data?.message || "Failed to delete medication");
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
    <>
      <div className="table-responsive">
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
        <ConfirmModal
          title="Delete Medication"
          message={`${toDelete.medicineName} (${toDelete.dosage})`}
          details="This medication will be permanently deleted from the database. This action cannot be undone."
          confirmText="Yes, Delete"
          loading={deleting}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}