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

const usePatientApi = () => {
  const search = useApiRequest(searchPatientsRequest, "Could not search patients");
  const get = useApiRequest(getPatientRequest, "Failed to load patient details");
  const create = useApiRequest(createPatientRequest, "Could not save patient");
  const remove = useApiRequest(deletePatientRequest, "Failed to remove patient");
  const medications = useApiRequest(getPatientMedicationsRequest, "Failed to load medications");
  const createMedication = useApiRequest(createMedicationRequest, "Could not add medication");
  const deleteMedication = useApiRequest(deleteMedicationRequest, "Failed to delete medication");
  const addDoctor = useApiRequest(addDoctorToPatientRequest, "Failed to assign doctor");
  const removeDoctor = useApiRequest(removeDoctorFromPatientRequest, "Failed to remove doctor");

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
