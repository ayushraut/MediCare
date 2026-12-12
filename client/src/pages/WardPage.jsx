import { useCallback, useEffect, useState } from "react";
import { useFormik } from "formik";
import { Link } from "react-router-dom";
import AppModal from "../components/common/AppModal";
import InputField from "../components/common/InputField";
import SelectField from "../components/common/SelectField";
import { WARD_TYPE_OPTIONS } from "../components/wards/data/wardOptions";
import useWardApi from "../hooks/useWardApi";
import useTranslation from "../hooks/useTranslation";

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
  const { t } = useTranslation("wards");

  const loadWards = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const wardList = await getWards();
      setWards(wardList);
    } catch (requestError) {
      setError(requestError.response?.data?.message || t("list.loadFailed"));
    } finally {
      setLoading(false);
    }
  }, [getWards, t]);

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
        setError(requestError.response?.data?.message || t("create.failed"));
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
      setDeleteError(requestError.response?.data?.message || t("list.deleteFailed"));
    } finally {
      setDeletingWard("");
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h3 className="mb-1">{t("page.title")}</h3>
          <p className="text-muted mb-0">{t("page.description")}</p>
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <section className="card mb-4" aria-label={t("page.createTitle")}>
        <div className="card-body">
          <h5 className="mb-3">{t("page.createTitle")}</h5>
          <form onSubmit={formik.handleSubmit}>
            <div className="row g-3 align-items-end">
              <InputField
                column={3}
                label={t("field.name")}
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
                label={t("field.type")}
                name="wardType"
                id="ward-type"
                value={formik.values.wardType}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.wardType}
                touched={formik.touched.wardType}
                required
                options={WARD_TYPE_OPTIONS.map((wardType) => ({
                  value: wardType,
                  label: t(`type.${wardType.toLowerCase()}`),
                }))}
                includeEmpty={false}
              />
              <InputField
                column={2}
                label={t("field.floor")}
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
                label={t("field.bedCount")}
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
                  {formik.isSubmitting ? t("create.creating") : t("create.submit")}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {loading ? (
        <div className="text-center py-4"><div className="spinner-border text-primary" role="status" aria-label={t("list.loading")} /></div>
      ) : wards.length === 0 ? (
        <div className="card"><div className="card-body text-muted">{t("list.empty")}</div></div>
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
                        <span className="text-muted">{t(`type.${ward.wardType.toLowerCase()}`)} · {ward.floor}</span>
                      </div>
                      <div className="d-flex flex-wrap align-items-center gap-2">
                        <span className="badge text-bg-light border">
                          {t("list.capacity", {
                            occupied,
                            total: ward.beds.length,
                            available: ward.beds.length - occupied,
                          })}
                        </span>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setWardToDelete(ward)}
                          disabled={occupied > 0 || deletingWard === ward._id}
                          title={occupied > 0 ? t("list.deleteDisabled") : t("list.deleteEmpty")}
                        >
                          {deletingWard === ward._id ? t("list.deleting") : t("list.delete")}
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
                                {bed.admission ? t("list.occupied") : t("list.available")}
                              </span>
                            </div>
                            {bed.admission?.patient ? (
                              <Link className="d-block mt-2" to={`/patients/${bed.admission.patient._id}`}>
                                {bed.admission.patient.givenName} {bed.admission.patient.familyName}
                                <small className="d-block text-muted">{bed.admission.patient.barcode}</small>
                              </Link>
                            ) : (
                              <small className="d-block mt-2 text-muted">{t("list.noPatient")}</small>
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
          title={t("list.deleteTitle")}
          message={wardToDelete.name}
          details={t("list.deleteDetails")}
          confirmText={t("list.delete")}
          loading={deletingWard === wardToDelete._id}
          onConfirm={() => handleDeleteWard(wardToDelete)}
          onCancel={() => setWardToDelete(null)}
        />
      )}
      {deleteError && (
        <AppModal
          variant="alert"
          title={t("list.deleteFailedTitle")}
          message={deleteError}
          onClose={() => setDeleteError("")}
        />
      )}
    </div>
  );
}

export default WardPage;
