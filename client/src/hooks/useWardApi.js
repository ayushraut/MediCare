import {
  assignPatientToBed as assignPatientToBedRequest,
  createWard as createWardRequest,
  deleteWard as deleteWardRequest,
  dischargePatient as dischargePatientRequest,
  getPatientAdmission as getPatientAdmissionRequest,
  getWards as getWardsRequest,
} from "../api/wardApi";
import useApiRequest from "./useApiRequest";
import useTranslation from "./useTranslation";

const useWardApi = () => {
  const { t } = useTranslation("wards");
  const get = useApiRequest(getWardsRequest, t("listLoadFailed"));
  const create = useApiRequest(createWardRequest, t("createFailed"));
  const remove = useApiRequest(deleteWardRequest, t("listDeleteFailed"));
  const getAdmission = useApiRequest(getPatientAdmissionRequest, t("admissionLoadFailed"));
  const assign = useApiRequest(assignPatientToBedRequest, t("admissionAssignFailed"));
  const discharge = useApiRequest(dischargePatientRequest, t("admissionDischargeFailed"));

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
