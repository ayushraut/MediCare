import { useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";
import AppModal from "../components/common/AppModal";
import InputField from "../components/common/InputField";
import usePatientApi from "../hooks/usePatientApi";
import usePharmacyApi from "../hooks/usePharmacyApi";
import useTranslation from "../hooks/useTranslation";
import { getMedicationFrequencyLabel } from "../components/patients/data/medicationOptions";
import useSnackbar from "../hooks/useSnackbar";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const formatDate = (date) => new Date(date).toLocaleDateString("en-IN");
const formatMoney = (paise) => currency.format(paise / 100);

const PharmacyPage = () => {
  const { t } = useTranslation("pharmacy");
  const { t: translatePatient } = useTranslation("patients");
  const { showSnackbar } = useSnackbar();
  const { getPatientMedications } = usePatientApi();
  const {
    createPharmacyBill,
    getPatientBills,
    searchPharmacyPatients,
  } = usePharmacyApi();
  const [patients, setPatients] = useState([]);
  const [patient, setPatient] = useState(null);
  const [medications, setMedications] = useState([]);
  const [bills, setBills] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [loadingPatientData, setLoadingPatientData] = useState(false);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState(null);
  const patientId = patient?._id;

  const billingFormik = useFormik({
    initialValues: { items: {} },
    onSubmit: async (values, { resetForm }) => {
      try {
        const bill = await createPharmacyBill({
          patientId: patient._id,
          items: Object.entries(values.items)
            .filter(([, item]) => item.selected)
            .map(([medicationId, item]) => ({
              medicationId,
              quantity: Number(item.quantity),
              unitPrice: Number(item.unitPrice),
            })),
        });
        setBills((previous) => [bill, ...previous]);
        setSelectedBill(bill);
        showSnackbar(t("billCreated"));
        resetForm();
      } catch (requestError) {
        setDialog({
          title: t("billCreateFailedTitle"),
          message: requestError.response?.data?.message || t("billCreateFailed"),
        });
      }
    },
  });

  useEffect(() => {
    if (!patientId) return undefined;
    let active = true;
    setLoadingPatientData(true);
    Promise.all([
      getPatientMedications(patientId),
      getPatientBills(patientId),
    ])
      .then(([patientMedications, patientBills]) => {
        if (!active) return;
        setMedications(patientMedications);
        setBills(patientBills);
      })
      .catch((requestError) => {
        if (active) {
          setDialog({
            title: t("recordsLoadFailedTitle"),
            message: requestError.response?.data?.message || t("recordsLoadFailed"),
          });
        }
      })
      .finally(() => {
        if (active) setLoadingPatientData(false);
      });

    return () => { active = false; };
  }, [getPatientBills, getPatientMedications, patientId, t]);

  const billedMedicationIds = useMemo(
    () => new Set(bills.flatMap((bill) => bill.items.map((item) => String(item.medicationId)))),
    [bills]
  );
  const availableMedications = medications.filter(
    (medication) => !billedMedicationIds.has(String(medication._id))
  );
  const selectedItems = Object.fromEntries(
    Object.entries(billingFormik.values.items).filter(([, item]) => item.selected)
  );
  const selectedMedicationIds = Object.keys(selectedItems);
  const invoiceTotalPaise = selectedMedicationIds.reduce((total, medicationId) => {
    const item = selectedItems[medicationId];
    const quantity = Number(item.quantity);
    const price = Number(item.unitPrice);
    if (!Number.isInteger(quantity) || quantity < 1 || item.unitPrice === "" || !Number.isFinite(price) || price < 0) {
      return total;
    }
    return total + Math.round(price * 100) * quantity;
  }, 0);
  const canCreateBill = selectedMedicationIds.length > 0 && selectedMedicationIds.every((medicationId) => {
    const item = selectedItems[medicationId];
    const quantity = Number(item.quantity);
    const price = Number(item.unitPrice);
    return Number.isInteger(quantity) && quantity > 0 && item.unitPrice !== "" && Number.isFinite(price) && price >= 0;
  });

  const handleSearch = async (values) => {
    const filters = Object.fromEntries(
      Object.entries(values)
        .map(([field, value]) => [field, value.trim()])
        .filter(([, value]) => value)
    );
    if (Object.keys(filters).length === 0) {
      setError(t("searchEmptyFields"));
      showSnackbar(t("searchEmptyFields"), "warning");
      return;
    }
    try {
      setError("");
      setPatients([]);
      const results = await searchPharmacyPatients(filters);
      setPatients(results);
      setHasSearched(true);
      showSnackbar(t("patientSearchResultsReady"));
    } catch (requestError) {
      setPatients([]);
      setError(requestError.response?.data?.message || t("searchFailed"));
      setHasSearched(false);
    }
  };

  const searchFormik = useFormik({
    initialValues: {
      givenName: "",
      familyName: "",
      barcode: "",
    },
    onSubmit: handleSearch,
  });

  const handleSelectPatient = (selectedPatient) => {
    setPatient(selectedPatient);
    setMedications([]);
    setBills([]);
    setSelectedBill(null);
    billingFormik.resetForm();
    setPatients([]);
    setHasSearched(false);
    searchFormik.resetForm();
  };

  return (
    <div className="pharmacy-page">
      <div className="mb-4 pharmacy-no-print">
        <h3 className="mb-1">{t("pageTitle")}</h3>
        <p className="text-muted mb-0">{t("pageDescription")}</p>
      </div>

      <section className="card mb-4 pharmacy-no-print" aria-label={t("searchTitle")}>
        <div className="card-body">
          <form className="row g-3 align-items-end" onSubmit={searchFormik.handleSubmit}>
            <InputField
              column={4}
              label={t("searchFirstName")}
              id="pharmacy-first-name"
              name="givenName"
              value={searchFormik.values.givenName}
              onChange={(event) => {
                searchFormik.handleChange(event);
                setPatients([]);
                setHasSearched(false);
                setError("");
              }}
              onBlur={searchFormik.handleBlur}
              error={searchFormik.errors.givenName}
              touched={searchFormik.touched.givenName}
            />
            <InputField
              column={4}
              label={t("searchLastName")}
              id="pharmacy-last-name"
              name="familyName"
              value={searchFormik.values.familyName}
              onChange={(event) => {
                searchFormik.handleChange(event);
                setPatients([]);
                setHasSearched(false);
                setError("");
              }}
              onBlur={searchFormik.handleBlur}
              error={searchFormik.errors.familyName}
              touched={searchFormik.touched.familyName}
            />
            <InputField
              column={4}
              label={t("searchBarcode")}
              id="pharmacy-barcode"
              name="barcode"
              value={searchFormik.values.barcode}
              onChange={(event) => {
                searchFormik.handleChange(event);
                setPatients([]);
                setHasSearched(false);
                setError("");
              }}
              onBlur={searchFormik.handleBlur}
              error={searchFormik.errors.barcode}
              touched={searchFormik.touched.barcode}
            />
            <div className="col-12 d-flex justify-content-end">
              <button type="submit" className="btn btn-brand" disabled={searchFormik.isSubmitting}>
                {searchFormik.isSubmitting ? t("searchSearching") : t("searchSubmit")}
              </button>
            </div>
          </form>
          {error && <div className="alert alert-danger mt-3 mb-0" role="alert">{error}</div>}

          {patients.length > 0 && (
            <div className="list-group mt-3">
              {patients.map((result) => (
                <button
                  type="button"
                  className="list-group-item list-group-item-action d-flex flex-wrap justify-content-between gap-2"
                  key={result._id}
                  onClick={() => handleSelectPatient(result)}
                >
                  <span><strong>{result.givenName} {result.familyName}</strong> · {result.barcode}</span>
                  <span className="text-muted">{result.mobile}</span>
                </button>
              ))}
            </div>
          )}
          {!searchFormik.isSubmitting && hasSearched && patients.length === 0 && !error && (
            <p className="text-muted mt-3 mb-0">{t("searchNoResults")}</p>
          )}
        </div>
      </section>

      {patient && (
        <div className="row g-4 pharmacy-no-print">
          <form className="col-lg-7" onSubmit={billingFormik.handleSubmit}>
            <section className="card h-100">
              <div className="card-body">
                <div className="mb-3">
                  <h5 className="mb-1">{patient.givenName} {patient.familyName}</h5>
                  <span className="text-muted">{patient.barcode} · {patient.mobile}</span>
                </div>
                {loadingPatientData ? (
                  <div className="text-center py-4"><div className="spinner-border text-primary" role="status" aria-label={t("recordsLoading")} /></div>
                ) : medications.length === 0 ? (
                  <p className="text-muted mb-0">{t("recordsNoMedications")}</p>
                ) : (
                  <div>
                    <h6 className="mb-3">{t("recordsPrescribedMedications")}</h6>
                    <div className="d-flex flex-column gap-2">
                      {medications.map((medication) => {
                        const medicationId = String(medication._id);
                        const billed = billedMedicationIds.has(medicationId);
                        const selected = Boolean(selectedItems[medicationId]);
                        const line = selectedItems[medicationId];
                        const quantity = Number(line?.quantity);
                        const unitPrice = Number(line?.unitPrice);
                        const validLine = Number.isInteger(quantity)
                          && quantity > 0
                          && line?.unitPrice !== ""
                          && Number.isFinite(unitPrice)
                          && unitPrice >= 0;

                        return (
                          <article className="border rounded p-3" key={medicationId}>
                            <div className="d-flex flex-wrap justify-content-between gap-2">
                              <div>
                                <InputField
                                  type="checkbox"
                                  className="mb-0"
                                  labelClassName="form-check-label fw-semibold"
                                  label={medication.medicineName}
                                  id={`medication-${medicationId}`}
                                  name={`items.${medicationId}.selected`}
                                  value={billingFormik.values.items[medicationId]?.selected ?? false}
                                  onChange={(event) => {
                                    billingFormik.handleChange(event);
                                    if (event.target.checked) {
                                      billingFormik.setFieldValue(`items.${medicationId}.quantity`, "1");
                                      billingFormik.setFieldValue(`items.${medicationId}.unitPrice`, "");
                                    }
                                  }}
                                  onBlur={billingFormik.handleBlur}
                                  error={billingFormik.errors.items?.[medicationId]?.selected}
                                  touched={billingFormik.touched.items?.[medicationId]?.selected}
                                  disabled={billed || loadingPatientData || billingFormik.isSubmitting}
                                />
                                <small className="text-muted">
                                  {medication.dosage} · {getMedicationFrequencyLabel(medication.frequency, translatePatient)} · {t("recordsPrescribedDate", { date: formatDate(medication.startDate) })}
                                </small>
                              </div>
                              {billed && <span className="badge text-bg-success align-self-start">{t("recordsBilled")}</span>}
                            </div>
                            {selected && (
                              <div className="row g-2 mt-2">
                                <div className="col-12 text-end small text-muted">
                                  {validLine
                                    ? t("recordsLineTotal", { total: formatMoney(Math.round(unitPrice * 100) * quantity) })
                                    : t("recordsInvalidLine")}
                                </div>
                                <InputField
                                  className="col-6"
                                  label={t("recordsQuantity")}
                                  id={`quantity-${medicationId}`}
                                  name={`items.${medicationId}.quantity`}
                                  type="number"
                                  min="1"
                                  max="100000"
                                  step="1"
                                  value={billingFormik.values.items[medicationId]?.quantity ?? ""}
                                  onChange={billingFormik.handleChange}
                                  onBlur={billingFormik.handleBlur}
                                  error={billingFormik.errors.items?.[medicationId]?.quantity}
                                  touched={billingFormik.touched.items?.[medicationId]?.quantity}
                                  required
                                />
                                <InputField
                                  className="col-6"
                                  label={t("recordsUnitPrice")}
                                  id={`price-${medicationId}`}
                                  name={`items.${medicationId}.unitPrice`}
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  placeholder={t("recordsPricePlaceholder")}
                                  value={billingFormik.values.items[medicationId]?.unitPrice ?? ""}
                                  onChange={billingFormik.handleChange}
                                  onBlur={billingFormik.handleBlur}
                                  error={billingFormik.errors.items?.[medicationId]?.unitPrice}
                                  touched={billingFormik.touched.items?.[medicationId]?.unitPrice}
                                  required
                                />
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </div>
                    {availableMedications.length === 0 && (
                      <p className="text-muted mt-3 mb-0">{t("recordsAllBilled")}</p>
                    )}
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-4">
                      <strong>{t("recordsSelectedTotal", { total: formatMoney(invoiceTotalPaise) })}</strong>
                      <button
                        type="submit"
                        className="btn btn-brand"
                        disabled={!canCreateBill || billingFormik.isSubmitting || loadingPatientData}
                      >
                        {billingFormik.isSubmitting ? t("recordsGenerating") : t("recordsGenerateBill")}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </form>
          <div className="col-lg-5">
            <section className="card h-100">
              <div className="card-body">
                <h6 className="mb-3">{t("recordsPreviousBills")}</h6>
                {bills.length === 0 ? (
                  <p className="text-muted mb-0">{t("recordsNoBills")}</p>
                ) : (
                  <div className="list-group">
                    {bills.map((bill) => (
                      <button
                        type="button"
                        className={`list-group-item list-group-item-action d-flex justify-content-between gap-2 ${selectedBill?._id === bill._id ? "active" : ""}`}
                        key={bill._id}
                        onClick={() => setSelectedBill(bill)}
                      >
                        <span>
                          <strong>{bill.invoiceNumber}</strong>
                          <small className="d-block">{formatDate(bill.createdAt)}</small>
                        </span>
                        <span>{formatMoney(bill.totalPaise)}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {selectedBill && (
        <section className="card mt-4 pharmacy-print-area">
          <div className="card-body p-4 p-md-5">
            <div className="d-flex flex-wrap justify-content-between gap-3 mb-4 pharmacy-no-print">
              <h5 className="mb-0">{t("billInvoicePreview")}</h5>
              <button type="button" className="btn btn-brand" onClick={() => window.print()}>
                <i className="bi bi-printer me-2"></i>{t("billPrint")}
              </button>
            </div>
            <div className="d-flex justify-content-between align-items-start border-bottom pb-3 mb-4">
              <div>
                <h2 className="mb-1">MediCare HMS</h2>
                <div className="text-muted">{t("billTitle")}</div>
              </div>
              <div className="text-end">
                <strong>{selectedBill.invoiceNumber}</strong>
                <div>{formatDate(selectedBill.createdAt)}</div>
              </div>
            </div>
            <div className="mb-4">
              <h6>{t("billTo")}</h6>
              <div>{selectedBill.patient.givenName} {selectedBill.patient.familyName}</div>
              <div>{selectedBill.patient.barcode} · {selectedBill.patient.mobile}</div>
            </div>
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>{t("billMedication")}</th>
                    <th>{t("billDosage")}</th>
                    <th className="text-end">{t("billQuantity")}</th>
                    <th className="text-end">{t("billUnitPrice")}</th>
                    <th className="text-end">{t("billTotal")}</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedBill.items.map((item) => (
                    <tr key={String(item.medicationId)}>
                      <td>{item.medicineName}</td>
                      <td>{item.dosage}</td>
                      <td className="text-end">{item.quantity}</td>
                      <td className="text-end">{formatMoney(item.unitPricePaise)}</td>
                      <td className="text-end">{formatMoney(item.lineTotalPaise)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th colSpan="4" className="text-end">{t("billInvoiceTotal")}</th>
                    <th className="text-end">{formatMoney(selectedBill.totalPaise)}</th>
                  </tr>
                </tfoot>
              </table>
            </div>
            <p className="text-muted small mb-0">{t("billGeneratedBy")}</p>
          </div>
        </section>
      )}

      {dialog && (
        <AppModal
          variant="alert"
          title={dialog.title}
          message={dialog.message}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}

export default PharmacyPage;
