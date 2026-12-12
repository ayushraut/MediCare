import { useState } from "react";
import Pagination from "../common/Pagination";
import AppModal from "../common/AppModal";
import usePatientApi from "../../hooks/usePatientApi";
import useTranslation from "../../hooks/useTranslation";
import { getMedicationFrequencyLabel } from "./data/medicationOptions";
import useSnackbar from "../../hooks/useSnackbar";

const LIMIT = 10;

const MedicationList = ({ medications, onDeleted }) => {
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null); // delete karaychi medication
  const [deleteError, setDeleteError] = useState("");
  const { deleteMedication, deletingMedication } = usePatientApi();
  const { t } = useTranslation("patients");
  const { showSnackbar } = useSnackbar();

  const total = medications.length;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  // delete kelyavar last page rikama zala tar mage ja
  const currentPage = Math.min(page, totalPages);

  const pageItems = medications.slice((currentPage - 1) * LIMIT, currentPage * LIMIT);

  const handleDelete = async () => {
    try {
      await deleteMedication(toDelete._id);
      setToDelete(null);
      showSnackbar(t("medicationRemoved"));
      onDeleted();
    } catch (err) {
      setToDelete(null);
      setDeleteError(err.response?.data?.message || t("medicationDeleteFailed"));
    }
  };

  if (!total) {
    return (
      <div className="text-center text-muted py-4">
        <i className="bi bi-capsule fs-2 d-block mb-2"></i>
        {t("medicationListEmpty")}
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
                  aria-label={t("medicationDeleteAria", { name: medication.medicineName })}
                  onClick={() => setToDelete(medication)}
                >
                  <i className="bi bi-trash"></i>
                </button>
              </div>
              <div className="small">
                <div><strong>{t("medicationDosage")}</strong> {medication.dosage}</div>
                <div><strong>{t("medicationFrequency")}</strong> {getMedicationFrequencyLabel(medication.frequency, t)}</div>
                <div><strong>{t("medicationStart")}</strong> {new Date(medication.startDate).toLocaleDateString()}</div>
                <div><strong>{t("medicationEnd")}</strong> {medication.endDate ? new Date(medication.endDate).toLocaleDateString() : "-"}</div>
                <div className="mt-2">
                  <strong className="me-1">{t("medicationStatus")}</strong>
                  <span className={`badge ${isActive(medication) ? "text-bg-success" : "text-bg-secondary"}`}>
                    {isActive(medication) ? t("medicationActive") : t("medicationCompleted")}
                  </span>
                </div>
                {medication.notes && (
                  <div className="mt-2 text-break"><strong>{t("notes")}:</strong> {medication.notes}</div>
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
              <th>{t("medicineName")}</th><th>{t("dosage")}</th><th>{t("frequency")}</th>
              <th>{t("medicationStart")}</th><th>{t("medicationEnd")}</th><th>{t("medicationStatus")}</th><th>{t("notes")}</th><th></th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((m) => (
              <tr key={m._id}>
                <td className="fw-semibold">{m.medicineName}</td>
                <td>{m.dosage}</td>
                <td>{getMedicationFrequencyLabel(m.frequency, t)}</td>
                <td>{new Date(m.startDate).toLocaleDateString()}</td>
                <td>{m.endDate ? new Date(m.endDate).toLocaleDateString() : "-"}</td>
                <td>
                  <span className={`badge ${isActive(m) ? "text-bg-success" : "text-bg-secondary"}`}>
                    {isActive(m) ? t("medicationActive") : t("medicationCompleted")}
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
          title={t("medicationDeleteTitle")}
          message={`${toDelete.medicineName} (${toDelete.dosage})`}
          details={t("medicationDeleteDetails")}
          confirmText={t("medicationConfirmDelete")}
          loading={deletingMedication}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
      {deleteError && (
        <AppModal
          variant="alert"
          title={t("medicationDeleteFailedTitle")}
          message={deleteError}
          onClose={() => setDeleteError("")}
        />
      )}
    </div>
  );
}

export default MedicationList;
