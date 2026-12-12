import { useCallback, useState } from "react";
import {
  createDoctor as createDoctorRequest,
  deleteDoctor as deleteDoctorRequest,
  getDoctorById as getDoctorByIdRequest,
  getDoctors as getDoctorsRequest,
  updateDoctor as updateDoctorRequest,
} from "../api/doctorApi";
import useApiRequest from "./useApiRequest";
import useTranslation from "./useTranslation";

const useDoctorApi = () => {
  const { t } = useTranslation("doctors");
  const [doctors, setDoctors] = useState([]);
  const {
    execute: executeList,
    loading,
    error: loadError,
    clearError: clearLoadError,
  } = useApiRequest(getDoctorsRequest, t("list.loadFailed"));
  const { execute: executeGet, loading: loadingDoctor, error: doctorError } =
    useApiRequest(getDoctorByIdRequest, t("edit.notFound"));
  const { execute: executeCreate, loading: creatingDoctor, error: createError } =
    useApiRequest(createDoctorRequest, t("create.failed"));
  const { execute: executeUpdate, loading: updatingDoctor, error: updateError } =
    useApiRequest(updateDoctorRequest, t("edit.failed"));
  const {
    execute: executeDelete,
    loading: deletingDoctor,
    error: deleteError,
    clearError: clearDeleteError,
  } = useApiRequest(deleteDoctorRequest, t("list.deleteFailed"));

  const fetchDoctors = useCallback(async () => {
    try {
      const result = await executeList();
      setDoctors(result);
      return result;
    } catch (requestError) {
      setDoctors([]);
      throw requestError;
    }
  }, [executeList]);

  const deleteDoctor = useCallback(async (doctorId) => {
    const result = await executeDelete(doctorId);
    setDoctors((currentDoctors) => currentDoctors.filter((doctor) => doctor._id !== doctorId));
    return result;
  }, [executeDelete]);

  const clearDoctors = useCallback(() => setDoctors([]), []);

  return {
    doctors,
    clearDoctors,
    fetchDoctors,
    getDoctorById: executeGet,
    createDoctor: executeCreate,
    updateDoctor: executeUpdate,
    deleteDoctor,
    loading,
    loadError,
    clearLoadError,
    loadingDoctor,
    doctorError,
    creatingDoctor,
    createError,
    updatingDoctor,
    updateError,
    deletingDoctor,
    deleteError,
    clearDeleteError,
  };
};

export default useDoctorApi;
