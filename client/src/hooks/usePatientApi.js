import {
  addDoctorToPatient as addDoctorToPatientRequest,
  createMedication as createMedicationRequest,
  createPatient as createPatientRequest,
  deleteMedication as deleteMedicationRequest,
  deletePatient as deletePatientRequest,
  getPatient as getPatientRequest,
  getPatientMedications as getPatientMedicationsRequest,
  removeDoctorFromPatient as removeDoctorFromPatientRequest,
  searchPatients as searchPatientsRequest,
} from "../api/patientApi";
import useApiRequest from "./useApiRequest";
import useTranslation from "./useTranslation";

const usePatientApi = () => {
  const { t } = useTranslation("patients");
  const search = useApiRequest(searchPatientsRequest, t("search.error"));
  const get = useApiRequest(getPatientRequest, t("detail.loadFailed"));
  const create = useApiRequest(createPatientRequest, t("create.requestError"));
  const remove = useApiRequest(deletePatientRequest, t("detail.removePatientFailed"));
  const medications = useApiRequest(getPatientMedicationsRequest, t("medication.loadFailed"));
  const createMedication = useApiRequest(createMedicationRequest, t("medication.requestError"));
  const deleteMedication = useApiRequest(deleteMedicationRequest, t("medication.deleteFailed"));
  const addDoctor = useApiRequest(addDoctorToPatientRequest, t("detail.assignDoctorFailed"));
  const removeDoctor = useApiRequest(removeDoctorFromPatientRequest, t("detail.removeDoctorFailed"));

  return {
    searchPatients: search.execute,
    searchingPatients: search.loading,
    searchError: search.error,
    clearSearchError: search.clearError,
    getPatient: get.execute,
    loadingPatient: get.loading,
    patientError: get.error,
    createPatient: create.execute,
    creatingPatient: create.loading,
    createPatientError: create.error,
    deletePatient: remove.execute,
    deletingPatient: remove.loading,
    deletePatientError: remove.error,
    clearDeletePatientError: remove.clearError,
    getPatientMedications: medications.execute,
    loadingMedications: medications.loading,
    medicationsError: medications.error,
    createMedication: createMedication.execute,
    creatingMedication: createMedication.loading,
    createMedicationError: createMedication.error,
    deleteMedication: deleteMedication.execute,
    deletingMedication: deleteMedication.loading,
    deleteMedicationError: deleteMedication.error,
    addDoctorToPatient: addDoctor.execute,
    addingDoctor: addDoctor.loading,
    addDoctorError: addDoctor.error,
    removeDoctorFromPatient: removeDoctor.execute,
    removingDoctor: removeDoctor.loading,
    removeDoctorError: removeDoctor.error,
  };
};

export default usePatientApi;
