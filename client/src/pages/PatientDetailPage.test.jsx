import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import api from "../api/axios";
import { getDoctors } from "../api/doctorApi";
import { addDoctorToPatient, removeDoctorFromPatient } from "../api/patientApi";
import PatientDetailPage from "./PatientDetailPage";

jest.mock("react-router-dom", () => ({
  Link: ({ to, children }) => <a href={to}>{children}</a>,
  useNavigate: () => jest.fn(),
  useLocation: () => ({ state: null }),
  useParams: () => ({ id: "patient-1" }),
}));

jest.mock("../api/axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), delete: jest.fn() },
}));

jest.mock("../api/doctorApi", () => ({ getDoctors: jest.fn() }));
jest.mock("../api/patientApi", () => ({
  addDoctorToPatient: jest.fn(),
  removeDoctorFromPatient: jest.fn(),
}));

const doctors = [
  { _id: "doctor-1", drName: "Anita", drSurname: "Shah", drMobile: "9876543210" },
  { _id: "doctor-2", drName: "Ravi", drSurname: "Patel", drMobile: "9876543211" },
];

beforeEach(() => {
  jest.clearAllMocks();
  api.get.mockImplementation((path) => {
    if (path === "/patient/patient-1") {
      return Promise.resolve({
        data: { _id: "patient-1", givenName: "Alex", familyName: "Doe", doctors: [] },
      });
    }
    return Promise.resolve({ data: [] });
  });
  getDoctors.mockResolvedValue({ data: doctors });
});

test("assigns multiple doctors to a patient and allows removing one", async () => {
  const assigned = [];
  addDoctorToPatient.mockImplementation(async (_patientId, doctorId) => {
    assigned.push(doctors.find((doctor) => doctor._id === doctorId));
    return {
      data: {
        _id: "patient-1",
        givenName: "Alex",
        familyName: "Doe",
        doctors: [...assigned],
      },
    };
  });
  removeDoctorFromPatient.mockImplementation(async (_patientId, doctorId) => {
    const remaining = assigned.filter((doctor) => doctor._id !== doctorId);
    assigned.splice(0, assigned.length, ...remaining);
    return {
      data: {
        _id: "patient-1",
        givenName: "Alex",
        familyName: "Doe",
        doctors: [...assigned],
      },
    };
  });

  render(<PatientDetailPage />);
  fireEvent.click(await screen.findByRole("button", { name: /Doctors/ }));
  const emergencyCheckbox = screen.getByRole("checkbox", {
    name: "Emergency case — assign a doctor immediately",
  });
  expect(screen.queryByRole("combobox", { name: "Select a doctor" })).not.toBeInTheDocument();
  fireEvent.click(emergencyCheckbox);

  const doctorSelect = screen.getByRole("combobox", { name: "Select a doctor" });
  fireEvent.change(doctorSelect, { target: { value: "doctor-1" } });
  fireEvent.click(doctorSelect.closest("form").querySelector('button[type="submit"]'));
  expect(await screen.findByRole("button", { name: "Remove Dr. Anita Shah" })).toBeInTheDocument();

  fireEvent.click(emergencyCheckbox);
  const secondDoctorSelect = screen.getByRole("combobox", { name: "Select a doctor" });
  fireEvent.change(secondDoctorSelect, { target: { value: "doctor-2" } });
  fireEvent.click(secondDoctorSelect.closest("form").querySelector('button[type="submit"]'));
  expect(await screen.findByRole("button", { name: "Remove Dr. Ravi Patel" })).toBeInTheDocument();
  expect(addDoctorToPatient).toHaveBeenCalledTimes(2);
  expect(addDoctorToPatient).toHaveBeenNthCalledWith(1, "patient-1", "doctor-1", true);
  expect(addDoctorToPatient).toHaveBeenNthCalledWith(2, "patient-1", "doctor-2", true);
  expect(screen.getByText("Doctors (2)")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Remove Dr. Anita Shah" }));
  await waitFor(() => expect(removeDoctorFromPatient).toHaveBeenCalledWith("patient-1", "doctor-1"));
  expect(screen.queryByRole("button", { name: "Remove Dr. Anita Shah" })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Remove Dr. Ravi Patel" })).toBeInTheDocument();
});
