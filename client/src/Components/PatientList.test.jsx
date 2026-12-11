import { fireEvent, render, screen } from "@testing-library/react";
import PatientList from "./PatientList";

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
}));

test("opens the patient details directly on the doctor assignment tab", () => {
  mockNavigate.mockClear();
  render(
    <PatientList
      patients={[
        {
          _id: "patient-1",
          barcode: "PAT1",
          givenName: "Alex",
          familyName: "Doe",
          sex: "Other",
          birthDate: "2000-01-01",
          mobile: "9876543210",
          doctors: [{ _id: "doctor-1", drName: "Anita", drSurname: "Shah" }],
        },
      ]}
    />
  );

  expect(screen.getAllByText("Dr. Anita Shah")).toHaveLength(2);
  fireEvent.click(screen.getAllByRole("button", { name: /assign doctor/i })[0]);

  expect(mockNavigate).toHaveBeenCalledWith("/patients/patient-1", {
    state: { tab: "doctors" },
  });
});
