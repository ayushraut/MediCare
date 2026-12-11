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
        },
      ]}
    />
  );

  fireEvent.click(screen.getByRole("button", { name: /assign doctor/i }));

  expect(mockNavigate).toHaveBeenCalledWith("/patients/patient-1", {
    state: { tab: "doctors" },
  });
});
