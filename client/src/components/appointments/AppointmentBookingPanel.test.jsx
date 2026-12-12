import { fireEvent, render, screen, waitFor } from "../../testUtils";
import {
  bookAppointment,
  getDoctorAvailability,
  getPatientAppointments,
} from "../../api/appointmentApi";
import { getDoctors } from "../../api/doctorApi";
import AppointmentBookingPanel from "./AppointmentBookingPanel";

jest.mock("../../api/appointmentApi", () => ({
  bookAppointment: jest.fn(),
  cancelAppointment: jest.fn(),
  getDoctorAvailability: jest.fn(),
  getPatientAppointments: jest.fn(),
}));

jest.mock("../../api/doctorApi", () => ({ getDoctors: jest.fn() }));

const doctor = { _id: "doctor-1", drName: "Anita", drSurname: "Shah" };

beforeEach(() => {
  jest.clearAllMocks();
  getDoctors.mockResolvedValue([doctor]);
  getPatientAppointments.mockResolvedValue([]);
  getDoctorAvailability.mockImplementation(async (_doctorId, month) => ({
    today: `${month}-01`,
    days: [{ date: `${month}-15`, availableSlots: ["09:00"] }],
  }));
  bookAppointment.mockImplementation(async (appointment) => ({
    ...appointment,
    _id: "appointment-1",
    status: "booked",
    doctorId: doctor,
  }));
});

test("books a patient into a selected available calendar slot", async () => {
  render(<AppointmentBookingPanel patientId="patient-1" />);

  fireEvent.change(await screen.findByLabelText("Doctor"), {
    target: { value: doctor._id },
  });

  const dateButton = await screen.findByRole("button", {
    name: /15, 1 available slots/,
  });
  fireEvent.click(dateButton);
  fireEvent.click(screen.getByRole("button", { name: "9:00 AM" }));
  fireEvent.click(screen.getByRole("button", { name: "Book Appointment" }));

  await waitFor(() => {
    expect(bookAppointment).toHaveBeenCalledWith(
      expect.objectContaining({
        patientId: "patient-1",
        doctorId: "doctor-1",
        startTime: "09:00",
      })
    );
  });
  expect(await screen.findByText("Booked")).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Appointment booked successfully.");
  expect(getDoctorAvailability).toHaveBeenCalled();
});
