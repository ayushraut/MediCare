import { useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";
import { Link } from "react-router-dom";
import SelectField from "../common/SelectField";
import useWardApi from "../../hooks/useWardApi";
import useTranslation from "../../hooks/useTranslation";
import useSnackbar from "../../hooks/useSnackbar";
import { WARD_TYPE_TRANSLATION_KEYS } from "./data/wardOptions";

const WardAdmissionPanel = ({ patient }) => {
  const [wards, setWards] = useState([]);
  const [admission, setAdmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { t } = useTranslation("wards");
  const { showSnackbar } = useSnackbar();
  const {
    getWards,
    getPatientAdmission,
    assignPatientToBed,
    dischargePatient,
  } = useWardApi();

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const [wardList, currentAdmission] = await Promise.all([
        getWards(),
        getPatientAdmission(patient._id),
      ]);
      setWards(wardList);
      setAdmission(currentAdmission);
    } catch (requestError) {
      setError(requestError.response?.data?.message || t("admissionLoadFailed"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // Load the current patient's bed assignment when this panel mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patient._id]);

  const formik = useFormik({
    initialValues: {
      selectedWard: "",
      selectedBed: "",
    },
    onSubmit: async (values, { resetForm }) => {
      try {
        setSaving(true);
        setError("");
        await assignPatientToBed(patient._id, values.selectedWard, values.selectedBed);
        showSnackbar(t("patientAdmitted"));
        resetForm();
        await load();
      } catch (requestError) {
        setError(requestError.response?.data?.message || t("admissionAssignFailed"));
      } finally {
        setSaving(false);
      }
    },
  });

  const availableBeds = useMemo(() => {
    const ward = wards.find((item) => item._id === formik.values.selectedWard);
    return ward?.beds.filter((bed) => !bed.admission) || [];
  }, [wards, formik.values.selectedWard]);

  const handleDischarge = async () => {
    try {
      setSaving(true);
      setError("");
      await dischargePatient(patient._id);
      showSnackbar(t("patientDischarged"));
      setAdmission(null);
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || t("admissionDischargeFailed"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-4"><div className="spinner-border text-primary" role="status" aria-label={t("admissionLoading")} /></div>;
  }

  return (
    <section aria-label={t("admissionTitle")}>
      <h5 className="mb-3">{t("admissionTitle")}</h5>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      {admission ? (
        <div className="card border-success-subtle bg-success-subtle mb-3">
          <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <strong>{t("admissionCurrentlyAdmitted")}</strong>
              <div>
                {admission.wardId?.name}
                {admission.wardId?.wardType && ` · ${t(WARD_TYPE_TRANSLATION_KEYS[admission.wardId.wardType])}`}
                {admission.wardId?.floor && ` · ${admission.wardId.floor}`}
              </div>
              <div>
                {t("admissionBed", {
                  bedNumber: admission.wardId?.beds?.find((bed) => bed._id === admission.bedId)?.bedNumber || t("admissionUnknownBed"),
                })}
              </div>
              <div className="text-muted">{t("admissionAdmittedAt", { date: new Date(admission.admittedAt).toLocaleString() })}</div>
            </div>
            <button type="button" className="btn btn-outline-danger" onClick={handleDischarge} disabled={saving}>
              {saving ? t("admissionSaving") : t("admissionDischarge")}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={formik.handleSubmit}>
          <p className="text-muted">{t("admissionNotAdmitted")}</p>
          <div className="row g-3 align-items-end">
            <SelectField
              column={5}
              label={t("admissionWard")}
              name="selectedWard"
              id="admission-ward"
              placeholder={t("admissionSelectWard")}
              value={formik.values.selectedWard}
              onChange={(event) => {
                formik.handleChange(event);
                formik.setFieldValue("selectedBed", "");
              }}
              onBlur={formik.handleBlur}
              error={formik.errors.selectedWard}
              touched={formik.touched.selectedWard}
              options={wards.map((ward) => {
                const freeBeds = ward.beds.filter((bed) => !bed.admission).length;
                return {
                  value: ward._id,
                  label: `${ward.name} · ${t(WARD_TYPE_TRANSLATION_KEYS[ward.wardType])} (${t("admissionBedsAvailable", { count: freeBeds })})`,
                  disabled: freeBeds === 0,
                };
              })}
              required
              disabled={saving || formik.isSubmitting}
            />
            <SelectField
              column={4}
              label={t("admissionBedAvailable")}
              name="selectedBed"
              id="admission-bed"
              placeholder={t("admissionSelectBed")}
              value={formik.values.selectedBed}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.selectedBed}
              touched={formik.touched.selectedBed}
              options={availableBeds.map((bed) => ({ value: bed._id, label: bed.bedNumber }))}
              required
              disabled={!formik.values.selectedWard || saving || formik.isSubmitting}
            />
            <div className="col-md-3">
              <button
                type="submit"
                className="btn btn-brand w-100"
                disabled={!formik.values.selectedBed || saving || formik.isSubmitting}
              >
                {saving ? t("admissionSaving") : t("admissionAdmit")}
              </button>
            </div>
          </div>
          {wards.length === 0 && (
            <p className="mt-3 mb-0">
              {t("admissionNoWards")} <Link to="/wards">{t("pageTitle")}</Link> {t("admissionNoWardsAfter")}
            </p>
          )}
        </form>
      )}
    </section>
  );
}

export default WardAdmissionPanel;
