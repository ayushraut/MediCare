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
  const get = useApiRequest(getWardsRequest, t("list.loadFailed"));
  const create = useApiRequest(createWardRequest, t("create.failed"));
  const remove = useApiRequest(deleteWardRequest, t("list.deleteFailed"));
  const getAdmission = useApiRequest(getPatientAdmissionRequest, t("admission.loadFailed"));
  const assign = useApiRequest(assignPatientToBedRequest, t("admission.assignFailed"));
  const discharge = useApiRequest(dischargePatientRequest, t("admission.dischargeFailed"));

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
