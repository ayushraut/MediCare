import {
  bookAppointment as bookAppointmentRequest,
  cancelAppointment as cancelAppointmentRequest,
  getDoctorAvailability as getDoctorAvailabilityRequest,
  getPatientAppointments as getPatientAppointmentsRequest,
} from "../api/appointmentApi";
import useApiRequest from "./useApiRequest";

const useAppointmentApi = () => {
  const getAppointments = useApiRequest(getPatientAppointmentsRequest, "Unable to load appointments");
  const getAvailability = useApiRequest(getDoctorAvailabilityRequest, "Unable to load doctor availability");
  const book = useApiRequest(bookAppointmentRequest, "Unable to book appointment");
  const cancel = useApiRequest(cancelAppointmentRequest, "Unable to cancel appointment");

  return {
    getPatientAppointments: getAppointments.execute,
    loadingAppointments: getAppointments.loading,
    appointmentsError: getAppointments.error,
    getDoctorAvailability: getAvailability.execute,
    loadingAvailability: getAvailability.loading,
    availabilityError: getAvailability.error,
    bookAppointment: book.execute,
    bookingAppointment: book.loading,
    bookingError: book.error,
    cancelAppointment: cancel.execute,
    cancellingAppointment: cancel.loading,
    cancelError: cancel.error,
  };
};

export default useAppointmentApi;
