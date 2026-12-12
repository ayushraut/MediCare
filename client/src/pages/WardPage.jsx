import { useCallback, useEffect, useState } from "react";
import { useFormik } from "formik";
import { Link } from "react-router-dom";
import AppModal from "../components/common/AppModal";
import InputField from "../components/common/InputField";
import SelectField from "../components/common/SelectField";
import { WARD_TYPE_OPTIONS } from "../components/wards/data/wardOptions";
import useWardApi from "../hooks/useWardApi";

const initialForm = {
  name: "",
  wardType: "General",
  floor: "",
  bedCount: "10",
};
const WardPage = () => {
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingWard, setDeletingWard] = useState("");
  const [wardToDelete, setWardToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [error, setError] = useState("");
  const { getWards, createWard, deleteWard } = useWardApi();

  const loadWards = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const wardList = await getWards();
      setWards(wardList);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load wards");
    } finally {
      setLoading(false);
    }
  }, [getWards]);

  useEffect(() => {
    loadWards();
  }, [loadWards]);

  const formik = useFormik({
    initialValues: initialForm,
    onSubmit: async (values, { resetForm }) => {
      try {
        setError("");
        await createWard({ ...values, bedCount: Number(values.bedCount) });
        resetForm();
        await loadWards();
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Failed to create ward");
      }
    },
  });

  const handleDeleteWard = async (ward) => {
    try {
      setError("");
      setDeletingWard(ward._id);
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
    <div>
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
          <form onSubmit={formik.handleSubmit}>
            <div className="row g-3 align-items-end">
              <InputField
                column={3}
                label="Ward name"
                name="name"
                id="ward-name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.name}
                touched={formik.touched.name}
                required
              />
              <SelectField
                column={3}
                label="Ward type"
                name="wardType"
                id="ward-type"
                value={formik.values.wardType}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.wardType}
                touched={formik.touched.wardType}
                required
                options={WARD_TYPE_OPTIONS}
                includeEmpty={false}
              />
              <InputField
                column={2}
                label="Floor / location"
                name="floor"
                id="ward-floor"
                value={formik.values.floor}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.floor}
                touched={formik.touched.floor}
                required
              />
              <InputField
                column={2}
                label="Number of beds"
                name="bedCount"
                id="ward-beds"
                type="number"
                min="1"
                max="200"
                value={formik.values.bedCount}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.bedCount}
                touched={formik.touched.bedCount}
                required
              />
              <div className="col-md-2">
                <button className="btn btn-brand w-100" type="submit" disabled={formik.isSubmitting}>
                  {formik.isSubmitting ? "Creating..." : "Create Ward"}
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
    </div>
  );
}

export default WardPage;
