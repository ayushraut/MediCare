import {
  bookAppointment as bookAppointmentRequest,
  cancelAppointment as cancelAppointmentRequest,
  getDoctorAvailability as getDoctorAvailabilityRequest,
  getPatientAppointments as getPatientAppointmentsRequest,
} from "../api/appointmentApi";
import useApiRequest from "./useApiRequest";
import useTranslation from "./useTranslation";

const useAppointmentApi = () => {
  const { t } = useTranslation("appointments");
  const getAppointments = useApiRequest(getPatientAppointmentsRequest, t("booking.loadErrorTitle"));
  const getAvailability = useApiRequest(getDoctorAvailabilityRequest, t("booking.availabilityFailed"));
  const book = useApiRequest(bookAppointmentRequest, t("booking.errorTitle"));
  const cancel = useApiRequest(cancelAppointmentRequest, t("booking.cancelFailed"));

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
