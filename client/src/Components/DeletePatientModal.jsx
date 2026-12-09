export default function DeletePatientModal({ patient, loading, onConfirm, onCancel }) {
    return (
        <>
            <div className="modal fade show d-block" tabIndex="-1" role="dialog">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content border-0" style={{ borderRadius: 16 }}>
                        <div className="modal-body p-4 text-center">
                            <div
                                className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle"
                                style={{ width: 64, height: 64, background: "#fdecea", color: "#dc3545", fontSize: "1.8rem" }}
                            >
                                <i className="bi bi-exclamation-triangle-fill"></i>
                            </div>

                            <h5 className="mb-2">Death Patient</h5>
                            <p className="mb-1">
                                <strong>{patient.givenName} {patient.familyName}</strong>{" "}
                                <span className="badge text-bg-info">{patient.barcode}</span>
                            </p>
                            <p className="text-muted small mb-4">
                                This patient and all their medications will be permanently removed from the database.
                                This action cannot be undone.
                            </p>

                            <div className="d-flex justify-content-center gap-2">
                                <button className="btn btn-outline-secondary" onClick={onCancel} disabled={loading}>
                                    Cancel
                                </button>
                                <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
                                    {loading && <span className="spinner-border spinner-border-sm me-2"></span>}
                                    Yes, Remove
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="modal-backdrop fade show"></div>
        </>
    );
}