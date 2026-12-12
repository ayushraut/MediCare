import {
  createPharmacyBill as createPharmacyBillRequest,
  getPatientBills as getPatientBillsRequest,
  searchPharmacyPatients as searchPharmacyPatientsRequest,
} from "../api/pharmacyApi";
import useApiRequest from "./useApiRequest";
import useTranslation from "./useTranslation";

const usePharmacyApi = () => {
  const { t } = useTranslation("pharmacy");
  const search = useApiRequest(searchPharmacyPatientsRequest, t("search.failed"));
  const getBills = useApiRequest(getPatientBillsRequest, t("records.loadError"));
  const createBill = useApiRequest(createPharmacyBillRequest, t("bill.createError"));

  return {
    searchPharmacyPatients: search.execute,
    searchingPatients: search.loading,
    searchError: search.error,
    getPatientBills: getBills.execute,
    loadingBills: getBills.loading,
    billsError: getBills.error,
    createPharmacyBill: createBill.execute,
    creatingBill: createBill.loading,
    createBillError: createBill.error,
  };
};

export default usePharmacyApi;
