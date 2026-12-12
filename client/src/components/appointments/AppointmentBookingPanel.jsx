import { useEffect, useMemo, useState } from "react";
import { Formik } from "formik";
import AppModal from "../common/AppModal";
import SelectField from "../common/SelectField";
import { getDoctors } from "../../api/doctorApi";
import {
  bookAppointment,
  cancelAppointment,
  getDoctorAvailability,
  getPatientAppointments,
} from "../../api/appointmentApi";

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

const AppointmentBookingContent = ({
  patientId,
  bookingFormik,
  appointments,
  setAppointments,
  selectedDate,
  setSelectedDate,
  saving,
  refreshAvailability,
  setRefreshAvailability,
  dialog,
  setDialog,
}) => {
  const [doctors, setDoctors] = useState([]);
  const [month, setMonth] = useState(() => getMonthKey(new Date()));
  const [availability, setAvailability] = useState({ days: [], today: getMonthKey(new Date()) + "-01" });
  const [loading, setLoading] = useState(true);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const doctorId = bookingFormik.values.doctorId;
  const selectedTime = bookingFormik.values.selectedTime;
  const setBookingFieldValue = bookingFormik.setFieldValue;

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [doctorResponse, appointmentResponse] = await Promise.all([
          getDoctors(),
          getPatientAppointments(patientId),
        ]);
        if (!active) return;
        setDoctors(doctorResponse.data);
        setAppointments(appointmentResponse.data);
      } catch (error) {
        if (active) {
          setDialog({
            title: "Unable to load appointments",
            message: error.response?.data?.message || "Please try again.",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [patientId, setAppointments, setDialog]);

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
      .then((response) => {
        if (active) setAvailability(response.data);
      })
      .catch((error) => {
        if (active) {
          setDialog({
            title: "Unable to load doctor availability",
            message: error.response?.data?.message || "Please try again.",
          });
        }
      })
      .finally(() => {
        if (active) setCalendarLoading(false);
      });

    return () => { active = false; };
  }, [doctorId, month, refreshAvailability, setBookingFieldValue, setDialog, setSelectedDate]);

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
      setAppointments((previous) => previous.map((appointment) =>
        appointment._id === appointmentId ? { ...appointment, status: "cancelled" } : appointment
      ));
      setRefreshAvailability((value) => value + 1);
    } catch (error) {
      setDialog({
        title: "Unable to cancel appointment",
        message: error.response?.data?.message || "Please try again.",
      });
    }
  };

  if (loading) {
    return <div className="text-center py-4"><div className="spinner-border text-primary" /></div>;
  }

  return (
    <section aria-label="Book an appointment">
      <h5 className="mb-1">Book an Appointment</h5>
      <p className="text-muted">
        Choose a doctor and an available time. Appointments are 15 minutes, Monday–Friday, 9 AM–5 PM hospital local time.
      </p>

      <div className="row g-3">
        <form className="col-lg-7" onSubmit={bookingFormik.handleSubmit}>
          <div className="card h-100">
            <div className="card-body">
              <SelectField
                className="mb-3"
                label="Doctor"
                name="doctorId"
                id="appointment-doctor"
                placeholder="Select a doctor"
                options={doctors.map((doctor) => ({
                  value: doctor._id,
                  label: `Dr. ${doctor.drName} ${doctor.drSurname}`,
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
                    aria-label="Previous month"
                  >
                    <i className="bi bi-chevron-left"></i>
                  </button>
                  <strong>{monthLabel}</strong>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => moveMonth(1)}
                    disabled={calendarLoading}
                    aria-label="Next month"
                  >
                    <i className="bi bi-chevron-right"></i>
                  </button>
                </div>

                {calendarLoading ? (
                  <div className="text-center py-4"><div className="spinner-border spinner-border-sm text-primary" /></div>
                ) : (
                  <div className="appointment-calendar" aria-label="Doctor availability calendar">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((weekday) => (
                      <div className="text-center small fw-semibold text-muted py-2" key={weekday}>
                        {weekday}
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
                          aria-label={`${date}, ${slots.length} available slots`}
                        >
                          <span>{day}</span>
                          {available && <small>{slots.length} slots</small>}
                        </button>
                      );
                    })}
                  </div>
                )}

                {selectedDate && (
                  <div className="mt-3">
                    <p className="mb-2 fw-semibold">{formatDate(selectedDate)} — choose a time</p>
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
                      {selectedSlots.length === 0 && <span className="text-muted">No times remain for this day.</span>}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-brand mt-3"
                  disabled={!selectedDate || !selectedTime || saving || calendarLoading || bookingFormik.isSubmitting}
                >
                  {saving ? "Booking..." : "Book Appointment"}
                </button>
              </div>
              )}
              {doctors.length === 0 && <p className="text-muted mb-0">No doctors are registered yet.</p>}
            </div>
          </div>
        </form>
        <div className="col-lg-5">
          <div className="card h-100">
            <div className="card-body">
              <h6 className="mb-3">Patient Appointments</h6>
              {appointments.length === 0 ? (
                <p className="text-muted mb-0">No appointments booked.</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {appointments.map((appointment) => (
                    <li className="list-group-item px-0" key={appointment._id}>
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <div>
                          <strong>{appointment.doctorId
                            ? `Dr. ${appointment.doctorId.drName} ${appointment.doctorId.drSurname}`
                            : "Doctor unavailable"}
                          </strong>
                          <div>{formatDate(appointment.appointmentDate)} · {formatTime(appointment.startTime)}</div>
                          <span className={`badge ${appointment.status === "booked" ? "text-bg-success" : "text-bg-secondary"}`}>
                            {appointment.status}
                          </span>
                        </div>
                        {appointment.status === "booked" && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleCancel(appointment._id)}
                            aria-label={`Cancel appointment with Dr. ${appointment.doctorId?.drName || ""}`}
                          >
                            Cancel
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

const AppointmentBookingPanel = ({ patientId }) => {
  const [appointments, setAppointments] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [refreshAvailability, setRefreshAvailability] = useState(0);
  const [dialog, setDialog] = useState(null);

  const handleSubmit = async (values, { setFieldValue }) => {
    if (!selectedDate || !values.selectedTime) return;
    try {
      setSaving(true);
      const response = await bookAppointment({
        patientId,
        doctorId: values.doctorId,
        appointmentDate: selectedDate,
        startTime: values.selectedTime,
      });
      setAppointments((previous) =>
        [...previous, response.data].sort((left, right) =>
          `${left.appointmentDate}${left.startTime}`.localeCompare(`${right.appointmentDate}${right.startTime}`)
        )
      );
      setFieldValue("selectedTime", "");
      setRefreshAvailability((value) => value + 1);
    } catch (error) {
      setDialog({
        title: "Unable to book appointment",
        message: error.response?.data?.message || "Please select another available time.",
      });
      setRefreshAvailability((value) => value + 1);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Formik initialValues={{ doctorId: "", selectedTime: "" }} onSubmit={handleSubmit}>
      {(bookingFormik) => (
        <AppointmentBookingContent
          patientId={patientId}
          bookingFormik={bookingFormik}
          appointments={appointments}
          setAppointments={setAppointments}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          saving={saving}
          refreshAvailability={refreshAvailability}
          setRefreshAvailability={setRefreshAvailability}
          dialog={dialog}
          setDialog={setDialog}
        />
      )}
    </Formik>
  );
}

export default AppointmentBookingPanel;
