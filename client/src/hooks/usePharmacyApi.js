import {
  createPharmacyBill as createPharmacyBillRequest,
  getPatientBills as getPatientBillsRequest,
  searchPharmacyPatients as searchPharmacyPatientsRequest,
} from "../api/pharmacyApi";
import useApiRequest from "./useApiRequest";

const usePharmacyApi = () => {
  const search = useApiRequest(searchPharmacyPatientsRequest, "Could not search patients");
  const getBills = useApiRequest(getPatientBillsRequest, "Unable to load pharmacy records");
  const createBill = useApiRequest(createPharmacyBillRequest, "Unable to generate bill");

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
