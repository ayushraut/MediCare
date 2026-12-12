import {
  assignPatientToBed as assignPatientToBedRequest,
  createWard as createWardRequest,
  deleteWard as deleteWardRequest,
  dischargePatient as dischargePatientRequest,
  getPatientAdmission as getPatientAdmissionRequest,
  getWards as getWardsRequest,
} from "../api/wardApi";
import useApiRequest from "./useApiRequest";

const useWardApi = () => {
  const get = useApiRequest(getWardsRequest, "Failed to load wards");
  const create = useApiRequest(createWardRequest, "Failed to create ward");
  const remove = useApiRequest(deleteWardRequest, "Failed to delete ward");
  const getAdmission = useApiRequest(getPatientAdmissionRequest, "Failed to load ward assignment");
  const assign = useApiRequest(assignPatientToBedRequest, "Failed to assign bed");
  const discharge = useApiRequest(dischargePatientRequest, "Failed to discharge patient");

  return {
    getWards: get.execute,
    loadingWards: get.loading,
    wardsError: get.error,
    createWard: create.execute,
    creatingWard: create.loading,
    createWardError: create.error,
    deleteWard: remove.execute,
    deletingWard: remove.loading,
    deleteWardError: remove.error,
    getPatientAdmission: getAdmission.execute,
    loadingAdmission: getAdmission.loading,
    admissionError: getAdmission.error,
    assignPatientToBed: assign.execute,
    assigningBed: assign.loading,
    assignBedError: assign.error,
    dischargePatient: discharge.execute,
    dischargingPatient: discharge.loading,
    dischargeError: discharge.error,
  };
};

export default useWardApi;
