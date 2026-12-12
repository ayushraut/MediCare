import { useCallback, useEffect, useState } from "react";
import { useFormik } from "formik";
import { Link } from "react-router-dom";
import AppModal from "../components/common/AppModal";
import InputField from "../components/common/InputField";
import SelectField from "../components/common/SelectField";
import {
  WARD_TYPE_OPTIONS,
  WARD_TYPE_TRANSLATION_KEYS,
} from "../components/wards/data/wardOptions";
import useWardApi from "../hooks/useWardApi";
import useTranslation from "../hooks/useTranslation";
import useSnackbar from "../hooks/useSnackbar";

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
  const { showSnackbar } = useSnackbar();

  const loadWards = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const wardList = await getWards();
      setWards(wardList);
    } catch (requestError) {
      setError(requestError.response?.data?.message || t("listLoadFailed"));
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
        showSnackbar(t("wardAdded"));
        resetForm();
        await loadWards();
      } catch (requestError) {
        setError(requestError.response?.data?.message || t("createFailed"));
      }
    },
  });

  const handleDeleteWard = async (ward) => {
    try {
      setError("");
      setDeletingWard(ward._id);
      await deleteWard(ward._id);
      showSnackbar(t("wardRemoved"));
      setWardToDelete(null);
      await loadWards();
    } catch (requestError) {
      setWardToDelete(null);
      setDeleteError(requestError.response?.data?.message || t("listDeleteFailed"));
    } finally {
      setDeletingWard("");
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h3 className="mb-1">{t("pageTitle")}</h3>
          <p className="text-muted mb-0">{t("pageDescription")}</p>
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <section className="card mb-4" aria-label={t("pageCreateTitle")}>
        <div className="card-body">
          <h5 className="mb-3">{t("pageCreateTitle")}</h5>
          <form onSubmit={formik.handleSubmit}>
            <div className="row g-3 align-items-end">
              <InputField
                column={3}
                label={t("name")}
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
                label={t("type")}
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
                  label: t(WARD_TYPE_TRANSLATION_KEYS[wardType]),
                }))}
                includeEmpty={false}
              />
              <InputField
                column={2}
                label={t("floor")}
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
                label={t("bedCount")}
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
                  {formik.isSubmitting ? t("createCreating") : t("createSubmit")}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {loading ? (
        <div className="text-center py-4"><div className="spinner-border text-primary" role="status" aria-label={t("listLoading")} /></div>
      ) : wards.length === 0 ? (
        <div className="card"><div className="card-body text-muted">{t("listEmpty")}</div></div>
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
                        <span className="text-muted">{t(WARD_TYPE_TRANSLATION_KEYS[ward.wardType])} · {ward.floor}</span>
                      </div>
                      <div className="d-flex flex-wrap align-items-center gap-2">
                        <span className="badge text-bg-light border">
                          {t("listCapacity", {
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
                          title={occupied > 0 ? t("listDeleteDisabled") : t("listDeleteEmpty")}
                        >
                          {deletingWard === ward._id ? t("listDeleting") : t("listDelete")}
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
                                {bed.admission ? t("listOccupied") : t("listAvailable")}
                              </span>
                            </div>
                            {bed.admission?.patient ? (
                              <Link className="d-block mt-2" to={`/patients/${bed.admission.patient._id}`}>
                                {bed.admission.patient.givenName} {bed.admission.patient.familyName}
                                <small className="d-block text-muted">{bed.admission.patient.barcode}</small>
                              </Link>
                            ) : (
                              <small className="d-block mt-2 text-muted">{t("listNoPatient")}</small>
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
          title={t("listDeleteTitle")}
          message={wardToDelete.name}
          details={t("listDeleteDetails")}
          confirmText={t("listDelete")}
          loading={deletingWard === wardToDelete._id}
          onConfirm={() => handleDeleteWard(wardToDelete)}
          onCancel={() => setWardToDelete(null)}
        />
      )}
      {deleteError && (
        <AppModal
          variant="alert"
          title={t("listDeleteFailedTitle")}
          message={deleteError}
          onClose={() => setDeleteError("")}
        />
      )}
    </div>
  );
}

export default WardPage;
