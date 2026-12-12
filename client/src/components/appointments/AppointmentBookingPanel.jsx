import { useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";
import AppModal from "../common/AppModal";
import SelectField from "../common/SelectField";
import useAppointmentApi from "../../hooks/useAppointmentApi";
import useDoctorApi from "../../hooks/useDoctorApi";
import useTranslation from "../../hooks/useTranslation";
import useSnackbar from "../../hooks/useSnackbar";

const getMonthKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

const formatTime = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

const AppointmentBookingPanel = ({ patientId }) => {
  const { fetchDoctors } = useDoctorApi();
  const {
    bookAppointment,
    cancelAppointment,
    getDoctorAvailability,
    getPatientAppointments,
  } = useAppointmentApi();
  const { t } = useTranslation("appointments");
  const { showSnackbar } = useSnackbar();
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [month, setMonth] = useState(() => getMonthKey(new Date()));
  const [availability, setAvailability] = useState({ days: [], today: getMonthKey(new Date()) + "-01" });
  const [selectedDate, setSelectedDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refreshAvailability, setRefreshAvailability] = useState(0);
  const [dialog, setDialog] = useState(null);

  const bookingFormik = useFormik({
    initialValues: {
      doctorId: "",
      selectedTime: "",
    },
    onSubmit: async (values, { setFieldValue }) => {
      if (!selectedDate || !values.selectedTime) return;
      try {
        setSaving(true);
        const appointment = await bookAppointment({
          patientId,
          doctorId: values.doctorId,
          appointmentDate: selectedDate,
          startTime: values.selectedTime,
        });
        showSnackbar(t("appointmentBooked"));
        setAppointments((previous) =>
          [...previous, appointment].sort((left, right) =>
            `${left.appointmentDate}${left.startTime}`.localeCompare(`${right.appointmentDate}${right.startTime}`)
          )
        );
        setFieldValue("selectedTime", "");
        setRefreshAvailability((value) => value + 1);
      } catch (error) {
        setDialog({
          title: t("bookingErrorTitle"),
          message: error.response?.data?.message || t("bookingError"),
        });
        setRefreshAvailability((value) => value + 1);
      } finally {
        setSaving(false);
      }
    },
  });

  const doctorId = bookingFormik.values.doctorId;
  const selectedTime = bookingFormik.values.selectedTime;
  const setBookingFieldValue = bookingFormik.setFieldValue;

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [doctorResponse, appointmentResponse] = await Promise.all([
          fetchDoctors(),
          getPatientAppointments(patientId),
        ]);
        if (!active) return;
        setDoctors(doctorResponse);
        setAppointments(appointmentResponse);
      } catch (error) {
        if (active) {
          setDialog({
            title: t("bookingLoadErrorTitle"),
            message: error.response?.data?.message || t("bookingLoadError"),
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [fetchDoctors, getPatientAppointments, patientId, t]);

  useEffect(() => {
    setSelectedDate("");
    setBookingFieldValue("selectedTime", "");
    if (!doctorId) {
      setAvailability({ days: [], today: getMonthKey(new Date()) + "-01" });
      return undefined;
    }

    let active = true;
    setCalendarLoading(true);
    setAvailability((previous) => ({ ...previous, days: [] }));
    getDoctorAvailability(doctorId, month)
      .then((result) => {
        if (active) setAvailability(result);
      })
      .catch((error) => {
        if (active) {
          setDialog({
            title: t("bookingAvailabilityErrorTitle"),
            message: error.response?.data?.message || t("bookingAvailabilityError"),
          });
        }
      })
      .finally(() => {
        if (active) setCalendarLoading(false);
      });

    return () => { active = false; };
  }, [doctorId, getDoctorAvailability, month, refreshAvailability, setBookingFieldValue, t]);

  const daysByDate = useMemo(
    () => new Map(availability.days.map((day) => [day.date, day.availableSlots])),
    [availability.days]
  );
  const [year, monthNumber] = month.split("-").map(Number);
  const firstWeekday = new Date(year, monthNumber - 1, 1).getDay();
  const daysInMonth = new Date(year, monthNumber, 0).getDate();
  const calendarCells = Array.from(
    { length: firstWeekday + daysInMonth },
    (_, index) => index - firstWeekday + 1
  );
  const monthLabel = new Date(year, monthNumber - 1, 1).toLocaleDateString([], {
    month: "long",
    year: "numeric",
  });
  const currentMonth = getMonthKey(new Date());
  const selectedSlots = daysByDate.get(selectedDate) || [];

  const moveMonth = (offset) => {
    const next = new Date(year, monthNumber - 1 + offset, 1);
    setMonth(getMonthKey(next));
  };

  const handleCancel = async (appointmentId) => {
    try {
      await cancelAppointment(appointmentId);
      showSnackbar(t("appointmentCancelled"));
      setAppointments((previous) => previous.map((appointment) =>
        appointment._id === appointmentId ? { ...appointment, status: "cancelled" } : appointment
      ));
      setRefreshAvailability((value) => value + 1);
    } catch (error) {
      setDialog({
        title: t("appointmentsCancelErrorTitle"),
        message: error.response?.data?.message || t("bookingCancelError"),
      });
    }
  };

  if (loading) {
    return <div className="text-center py-4"><div className="spinner-border text-primary" /></div>;
  }

  return (
    <section aria-label={t("pageAriaLabel")}>
      <h5 className="mb-1">{t("pageTitle")}</h5>
      <p className="text-muted">{t("pageInstructions")}</p>

      <div className="row g-3">
        <form className="col-lg-7" onSubmit={bookingFormik.handleSubmit}>
          <div className="card h-100">
            <div className="card-body">
              <SelectField
                className="mb-3"
                label={t("doctor")}
                name="doctorId"
                id="appointment-doctor"
                placeholder={t("selectDoctor")}
                value={bookingFormik.values.doctorId}
                onChange={bookingFormik.handleChange}
                onBlur={bookingFormik.handleBlur}
                error={bookingFormik.errors.doctorId}
                touched={bookingFormik.touched.doctorId}
                required
                options={doctors.map((doctor) => ({
                  value: doctor._id,
                  label: t("doctorOption", { name: `${doctor.drName} ${doctor.drSurname}` }),
                }))}
              />

              {doctorId && (
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => moveMonth(-1)}
                      disabled={calendarLoading || month <= currentMonth}
                      aria-label={t("calendarPreviousMonth")}
                    >
                      <i className="bi bi-chevron-left"></i>
                    </button>
                    <strong>{monthLabel}</strong>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => moveMonth(1)}
                      disabled={calendarLoading}
                      aria-label={t("calendarNextMonth")}
                    >
                      <i className="bi bi-chevron-right"></i>
                    </button>
                  </div>

                  {calendarLoading ? (
                    <div className="text-center py-4"><div className="spinner-border spinner-border-sm text-primary" /></div>
                  ) : (
                    <div className="appointment-calendar" aria-label={t("calendarAriaLabel")}>
                      {["sun", "mon", "tue", "wed", "thu", "fri", "sat"].map((weekday) => (
                        <div className="text-center small fw-semibold text-muted py-2" key={weekday}>
                          {t(`calendarWeekday${weekday[0].toUpperCase()}${weekday.slice(1)}`)}
                        </div>
                      ))}
                      {calendarCells.map((day, index) => {
                        if (day < 1) return <div key={`blank-${index}`} />;
                        const date = `${month}-${String(day).padStart(2, "0")}`;
                        const slots = daysByDate.get(date) || [];
                        const available = slots.length > 0 && date >= availability.today;
                        return (
                          <button
                            type="button"
                            key={date}
                            className={`btn btn-sm d-flex flex-column align-items-center justify-content-center ${
                              selectedDate === date ? "btn-primary" : available ? "btn-outline-success" : "btn-light"
                            }`}
                            disabled={!available}
                            onClick={() => {
                              setSelectedDate(date);
                              bookingFormik.setFieldValue("selectedTime", "");
                            }}
                            aria-label={t("calendarAvailableSlotsAria", { date, count: slots.length })}
                          >
                            <span>{day}</span>
                            {available && <small>{t("calendarSlots", { count: slots.length })}</small>}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {selectedDate && (
                    <div className="mt-3">
                      <p className="mb-2 fw-semibold">{t("calendarChooseTime", { date: formatDate(selectedDate) })}</p>
                      <div className="d-flex flex-wrap gap-2">
                        {selectedSlots.map((time) => (
                          <button
                            type="button"
                            className={`btn btn-sm ${selectedTime === time ? "btn-primary" : "btn-outline-primary"}`}
                            key={time}
                            onClick={() => bookingFormik.setFieldValue("selectedTime", time)}
                          >
                            {formatTime(time)}
                          </button>
                        ))}
                        {selectedSlots.length === 0 && <span className="text-muted">{t("calendarNoSlots")}</span>}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-brand mt-3"
                    disabled={!selectedDate || !selectedTime || saving || calendarLoading || bookingFormik.isSubmitting}
                  >
                    {saving ? t("bookingSubmitting") : t("bookingSubmit")}
                  </button>
                </div>
              )}
              {doctors.length === 0 && <p className="text-muted mb-0">{t("doctorsEmpty")}</p>}
            </div>
          </div>
        </form>
        <div className="col-lg-5">
          <div className="card h-100">
            <div className="card-body">
              <h6 className="mb-3">{t("appointmentsTitle")}</h6>
              {appointments.length === 0 ? (
                <p className="text-muted mb-0">{t("appointmentsEmpty")}</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {appointments.map((appointment) => (
                    <li className="list-group-item px-0" key={appointment._id}>
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <div>
                          <strong>{appointment.doctorId
                            ? `Dr. ${appointment.doctorId.drName} ${appointment.doctorId.drSurname}`
                            : t("appointmentsDoctorUnavailable")}
                          </strong>
                          <div>{formatDate(appointment.appointmentDate)} · {formatTime(appointment.startTime)}</div>
                          <span className={`badge ${appointment.status === "booked" ? "text-bg-success" : "text-bg-secondary"}`}>
                            {t(`status${appointment.status[0].toUpperCase()}${appointment.status.slice(1)}`)}
                          </span>
                        </div>
                        {appointment.status === "booked" && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleCancel(appointment._id)}
                            aria-label={t("appointmentsCancelAria", { name: appointment.doctorId?.drName || "" })}
                          >
                            {t("appointmentsCancel")}
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {dialog && (
        <AppModal
          variant="alert"
          title={dialog.title}
          message={dialog.message}
          onClose={() => setDialog(null)}
        />
      )}
    </section>
  );
}

export default AppointmentBookingPanel;
