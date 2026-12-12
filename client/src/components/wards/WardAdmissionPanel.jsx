import { useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";
import { Link } from "react-router-dom";
import {
  assignPatientToBed,
  dischargePatient,
  getPatientAdmission,
  getWards,
} from "../../api/wardApi";

export default function WardAdmissionPanel({ patient }) {
  const [wards, setWards] = useState([]);
  const [admission, setAdmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const [wardResponse, admissionResponse] = await Promise.all([
        getWards(),
        getPatientAdmission(patient._id),
      ]);
      setWards(wardResponse.data);
      setAdmission(admissionResponse.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load ward assignment");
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
    initialValues: { selectedWard: "", selectedBed: "" },
    onSubmit: async (values, { resetForm }) => {
      try {
        setSaving(true);
        setError("");
        await assignPatientToBed(patient._id, values.selectedWard, values.selectedBed);
        resetForm();
        await load();
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Failed to assign bed");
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
      setAdmission(null);
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to discharge patient");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-4"><div className="spinner-border text-primary" /></div>;
  }

  return (
    <section aria-label="Ward and bed assignment">
      <h5 className="mb-3">Ward &amp; Bed Assignment</h5>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      {admission ? (
        <div className="card border-success-subtle bg-success-subtle mb-3">
          <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <strong>Currently admitted</strong>
              <div>{admission.wardId?.name} · {admission.wardId?.wardType} · {admission.wardId?.floor}</div>
              <div>
                Bed: {admission.wardId?.beds?.find((bed) => bed._id === admission.bedId)?.bedNumber || "Unknown"}
              </div>
              <div className="text-muted">Admitted {new Date(admission.admittedAt).toLocaleString()}</div>
            </div>
            <button type="button" className="btn btn-outline-danger" onClick={handleDischarge} disabled={saving}>
              {saving ? "Saving..." : "Discharge & Release Bed"}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={formik.handleSubmit}>
          <p className="text-muted">This patient is not currently admitted to a ward.</p>
          <div className="row g-3 align-items-end">
            <div className="col-md-5">
              <label className="form-label" htmlFor="admission-ward">Ward</label>
              <select
                id="admission-ward"
                name="selectedWard"
                className="form-select"
                value={formik.values.selectedWard}
                onChange={(event) => {
                  formik.setFieldValue("selectedWard", event.target.value);
                  formik.setFieldValue("selectedBed", "");
                }}
                required
                disabled={saving || formik.isSubmitting}
              >
                <option value="">Select a ward</option>
                {wards.map((ward) => {
                  const freeBeds = ward.beds.filter((bed) => !bed.admission).length;
                  return (
                    <option key={ward._id} value={ward._id} disabled={freeBeds === 0}>
                      {ward.name} · {ward.wardType} ({freeBeds} beds available)
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="admission-bed">Available bed</label>
              <select
                id="admission-bed"
                name="selectedBed"
                className="form-select"
                value={formik.values.selectedBed}
                onChange={formik.handleChange}
                required
                disabled={!formik.values.selectedWard || saving || formik.isSubmitting}
              >
                <option value="">Select a bed</option>
                {availableBeds.map((bed) => <option key={bed._id} value={bed._id}>{bed.bedNumber}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <button type="submit" className="btn btn-brand w-100" disabled={!formik.values.selectedBed || saving || formik.isSubmitting}>
                {saving ? "Saving..." : "Admit to Bed"}
              </button>
            </div>
          </div>
          {wards.length === 0 && (
            <p className="mt-3 mb-0">No wards exist yet. Create wards in the <Link to="/wards">Wards &amp; Beds</Link> section.</p>
          )}
        </form>
      )}
    </section>
  );
}
