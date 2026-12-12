import { useCallback, useState } from "react";
import {
  createDoctor as createDoctorRequest,
  deleteDoctor as deleteDoctorRequest,
  getDoctorById as getDoctorByIdRequest,
  getDoctors as getDoctorsRequest,
  updateDoctor as updateDoctorRequest,
} from "../api/doctorApi";
import useApiRequest from "./useApiRequest";

const useDoctorApi = () => {
  const [doctors, setDoctors] = useState([]);
  const {
    execute: executeList,
    loading,
    error: loadError,
    clearError: clearLoadError,
  } = useApiRequest(getDoctorsRequest, "Could not load doctors");
  const { execute: executeGet, loading: loadingDoctor, error: doctorError } =
    useApiRequest(getDoctorByIdRequest, "Doctor not found");
  const { execute: executeCreate, loading: creatingDoctor, error: createError } =
    useApiRequest(createDoctorRequest, "Could not add doctor");
  const { execute: executeUpdate, loading: updatingDoctor, error: updateError } =
    useApiRequest(updateDoctorRequest, "Could not update doctor");
  const {
    execute: executeDelete,
    loading: deletingDoctor,
    error: deleteError,
    clearError: clearDeleteError,
  } = useApiRequest(deleteDoctorRequest, "Could not delete doctor");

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
