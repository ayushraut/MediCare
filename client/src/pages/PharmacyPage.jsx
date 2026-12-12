import { useEffect, useMemo, useState } from "react";
import { Formik } from "formik";
import AppModal from "../components/common/AppModal";
import InputField from "../components/common/InputField";
import api from "../api/axios";
import {
  createPharmacyBill,
  getPatientBills,
  searchPharmacyPatients,
} from "../api/pharmacyApi";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const formatDate = (date) => new Date(date).toLocaleDateString("en-IN");
const formatMoney = (paise) => currency.format(paise / 100);

const PharmacyPage = () => {
  const [patients, setPatients] = useState([]);
  const [patient, setPatient] = useState(null);
  const [billingFormKey, setBillingFormKey] = useState(0);
  const [medications, setMedications] = useState([]);
  const [bills, setBills] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [loadingPatientData, setLoadingPatientData] = useState(false);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState(null);
  const patientId = patient?._id;

  useEffect(() => {
    if (!patientId) return undefined;
    let active = true;
    setLoadingPatientData(true);
    Promise.all([
      api.get(`/patient/${patientId}/medications`),
      getPatientBills(patientId),
    ])
      .then(([medicationResponse, billResponse]) => {
        if (!active) return;
        setMedications(medicationResponse.data);
        setBills(billResponse.data);
      })
      .catch((requestError) => {
        if (active) {
          setDialog({
            title: "Unable to load pharmacy records",
            message: requestError.response?.data?.message || "Please try again.",
          });
        }
      })
      .finally(() => {
        if (active) setLoadingPatientData(false);
      });

    return () => { active = false; };
  }, [patientId]);

  const billedMedicationIds = useMemo(
    () => new Set(bills.flatMap((bill) => bill.items.map((item) => String(item.medicationId)))),
    [bills]
  );
  const availableMedications = medications.filter(
    (medication) => !billedMedicationIds.has(String(medication._id))
  );
  const handleSearch = async (values) => {
    const filters = Object.fromEntries(
      Object.entries(values)
        .map(([field, value]) => [field, value.trim()])
        .filter(([, value]) => value)
    );
    if (Object.keys(filters).length === 0) {
      setError("Enter a first name, last name, or patient barcode.");
      return;
    }
    try {
      setError("");
      setPatients([]);
      const response = await searchPharmacyPatients(filters);
      setPatients(response.data);
      setHasSearched(true);
    } catch (requestError) {
      setPatients([]);
      setError(requestError.response?.data?.message || "Could not search patients");
      setHasSearched(false);
    }
  };

  return (
    <Formik
      initialValues={{ givenName: "", familyName: "", barcode: "" }}
      onSubmit={handleSearch}
    >
      {(searchFormik) => {
        const handleSelectPatient = (selectedPatient) => {
          setPatient(selectedPatient);
          setMedications([]);
          setBills([]);
          setSelectedBill(null);
          setPatients([]);
          setHasSearched(false);
          setBillingFormKey((value) => value + 1);
          searchFormik.resetForm();
        };

        return (
          <div className="pharmacy-page">
            <div className="mb-4 pharmacy-no-print">
              <h3 className="mb-1">Pharmacy &amp; Billing</h3>
              <p className="text-muted mb-0">Select a patient's prescribed medicines, enter quantity and unit price, then create an invoice.</p>
            </div>

            <section className="card mb-4 pharmacy-no-print" aria-label="Find patient">
              <div className="card-body">
                <form className="row g-3 align-items-end" onSubmit={searchFormik.handleSubmit}>
                  <InputField
                    className="col-md-4"
                    label="First name"
                    id="pharmacy-first-name"
                    name="givenName"
                    onChange={() => {
                      setPatients([]);
                      setHasSearched(false);
                      setError("");
                    }}
                  />
                  <InputField
                    className="col-md-4"
                    label="Last name"
                    id="pharmacy-last-name"
                    name="familyName"
                    onChange={() => {
                      setPatients([]);
                      setHasSearched(false);
                      setError("");
                    }}
                  />
                  <InputField
                    className="col-md-4"
                    label="Patient barcode"
                    id="pharmacy-barcode"
                    name="barcode"
                    onChange={() => {
                      setPatients([]);
                      setHasSearched(false);
                      setError("");
                    }}
                  />
                  <div className="col-12 d-flex justify-content-end">
                    <button type="submit" className="btn btn-brand" disabled={searchFormik.isSubmitting}>
                      {searchFormik.isSubmitting ? "Searching..." : "Find Patient"}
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
                  <p className="text-muted mt-3 mb-0">No matching patients found.</p>
                )}
              </div>
            </section>

            {patient && (
              <Formik
                key={`${patient._id}-${billingFormKey}`}
                initialValues={{ items: {} }}
                onSubmit={async (values, { resetForm }) => {
                  try {
                    const response = await createPharmacyBill({
                      patientId: patient._id,
                      items: Object.entries(values.items)
                        .filter(([, item]) => item.selected)
                        .map(([medicationId, item]) => ({
                          medicationId,
                          quantity: Number(item.quantity),
                          unitPrice: Number(item.unitPrice),
                        })),
                    });
                    setBills((previous) => [response.data, ...previous]);
                    setSelectedBill(response.data);
                    resetForm();
                  } catch (requestError) {
                    setDialog({
                      title: "Unable to generate bill",
                      message: requestError.response?.data?.message || "Please check the selected medicines and try again.",
                    });
                  }
                }}
              >
                {(billingFormik) => {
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

                  return (
                    <div className="row g-4 pharmacy-no-print">
                      <form className="col-lg-7" onSubmit={billingFormik.handleSubmit}>
                        <section className="card h-100">
                          <div className="card-body">
                            <div className="mb-3">
                              <h5 className="mb-1">{patient.givenName} {patient.familyName}</h5>
                              <span className="text-muted">{patient.barcode} · {patient.mobile}</span>
                            </div>
                            {loadingPatientData ? (
                              <div className="text-center py-4"><div className="spinner-border text-primary" /></div>
                            ) : medications.length === 0 ? (
                              <p className="text-muted mb-0">This patient has no medication records to bill.</p>
                            ) : (
                              <div>
                                <h6 className="mb-3">Prescribed medications</h6>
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
                                              onChange={(event) => {
                                                if (event.target.checked) {
                                                  billingFormik.setFieldValue(`items.${medicationId}.quantity`, "1");
                                                  billingFormik.setFieldValue(`items.${medicationId}.unitPrice`, "");
                                                }
                                              }}
                                              disabled={billed || loadingPatientData || billingFormik.isSubmitting}
                                            />
                                            <small className="text-muted">
                                              {medication.dosage} · {medication.frequency} · prescribed {formatDate(medication.startDate)}
                                            </small>
                                          </div>
                                          {billed && <span className="badge text-bg-success align-self-start">Billed</span>}
                                        </div>
                                        {selected && (
                                          <div className="row g-2 mt-2">
                                            <div className="col-12 text-end small text-muted">
                                              Line total: {validLine
                                                ? formatMoney(Math.round(unitPrice * 100) * quantity)
                                                : "Enter a valid quantity and unit price"}
                                            </div>
                                            <InputField
                                              className="col-6"
                                              label="Quantity"
                                              id={`quantity-${medicationId}`}
                                              name={`items.${medicationId}.quantity`}
                                              type="number"
                                              min="1"
                                              max="100000"
                                              step="1"
                                            />
                                            <InputField
                                              className="col-6"
                                              label="Unit price (₹)"
                                              id={`price-${medicationId}`}
                                              name={`items.${medicationId}.unitPrice`}
                                              type="number"
                                              min="0"
                                              step="0.01"
                                              placeholder="0.00"
                                            />
                                          </div>
                                        )}
                                      </article>
                                    );
                                  })}
                                </div>
                                {availableMedications.length === 0 && (
                                  <p className="text-muted mt-3 mb-0">All prescribed medications have already been billed.</p>
                                )}
                                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-4">
                                  <strong>Selected total: {formatMoney(invoiceTotalPaise)}</strong>
                                  <button
                                    type="submit"
                                    className="btn btn-brand"
                                    disabled={!canCreateBill || billingFormik.isSubmitting || loadingPatientData}
                                  >
                                    {billingFormik.isSubmitting ? "Generating..." : "Generate Bill"}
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
                            <h6 className="mb-3">Previous bills</h6>
                            {bills.length === 0 ? (
                              <p className="text-muted mb-0">No bills have been generated for this patient.</p>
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
                  );
                }}
              </Formik>
            )}

            {selectedBill && (
              <section className="card mt-4 pharmacy-print-area">
                <div className="card-body p-4 p-md-5">
                  <div className="d-flex flex-wrap justify-content-between gap-3 mb-4 pharmacy-no-print">
                    <h5 className="mb-0">Invoice preview</h5>
                    <button type="button" className="btn btn-brand" onClick={() => window.print()}>
                      <i className="bi bi-printer me-2"></i>Print / Save as PDF
                    </button>
                  </div>
                  <div className="d-flex justify-content-between align-items-start border-bottom pb-3 mb-4">
                    <div>
                      <h2 className="mb-1">MediCare HMS</h2>
                      <div className="text-muted">Pharmacy Invoice</div>
                    </div>
                    <div className="text-end">
                      <strong>{selectedBill.invoiceNumber}</strong>
                      <div>{formatDate(selectedBill.createdAt)}</div>
                    </div>
                  </div>
                  <div className="mb-4">
                    <h6>Bill to</h6>
                    <div>{selectedBill.patient.givenName} {selectedBill.patient.familyName}</div>
                    <div>{selectedBill.patient.barcode} · {selectedBill.patient.mobile}</div>
                  </div>
                  <div className="table-responsive">
                    <table className="table align-middle">
                      <thead>
                        <tr>
                          <th>Medication</th>
                          <th>Dosage</th>
                          <th className="text-end">Qty</th>
                          <th className="text-end">Unit price</th>
                          <th className="text-end">Total</th>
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
                          <th colSpan="4" className="text-end">Invoice total</th>
                          <th className="text-end">{formatMoney(selectedBill.totalPaise)}</th>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  <p className="text-muted small mb-0">Generated by MediCare HMS Pharmacy.</p>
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
      }}
    </Formik>
  );
}

export default PharmacyPage;
