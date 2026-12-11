import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import api from "../api/axios";
import {
  createPharmacyBill,
  getPatientBills,
  searchPharmacyPatients,
} from "../api/pharmacyApi";
import PharmacyPage from "./PharmacyPage";

jest.mock("../api/axios", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

jest.mock("../api/pharmacyApi", () => ({
  createPharmacyBill: jest.fn(),
  getPatientBills: jest.fn(),
  searchPharmacyPatients: jest.fn(),
}));

const patient = {
  _id: "patient-1",
  barcode: "PAT001",
  givenName: "Alex",
  familyName: "Doe",
  mobile: "9876543210",
};

const medication = {
  _id: "medication-1",
  medicineName: "Paracetamol",
  dosage: "500mg",
  frequency: "Twice a day",
  startDate: "2026-12-01",
};

beforeEach(() => {
  jest.clearAllMocks();
  searchPharmacyPatients.mockResolvedValue({ data: [patient] });
  getPatientBills.mockResolvedValue({ data: [] });
  api.get.mockResolvedValue({ data: [medication] });
  createPharmacyBill.mockResolvedValue({
    data: {
      _id: "bill-1",
      invoiceNumber: "PH-000001",
      patient,
      createdAt: "2026-12-11T00:00:00.000Z",
      totalPaise: 2100,
      items: [{
        medicationId: medication._id,
        medicineName: medication.medicineName,
        dosage: medication.dosage,
        quantity: 2,
        unitPricePaise: 1050,
        lineTotalPaise: 2100,
      }],
    },
  });
});

test("generates an INR bill from selected patient medications", async () => {
  render(<PharmacyPage />);

  fireEvent.change(screen.getByLabelText("First name"), {
    target: { value: "Alex" },
  });
  expect(searchPharmacyPatients).not.toHaveBeenCalled();
  expect(screen.queryByText("No matching patients found.")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Find Patient" }));
  await waitFor(() => {
    expect(searchPharmacyPatients).toHaveBeenCalledWith({ givenName: "Alex" });
  });
  fireEvent.click(await screen.findByRole("button", { name: /Alex Doe/ }));

  fireEvent.click(await screen.findByLabelText("Paracetamol"));
  fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "2" } });
  fireEvent.change(screen.getByLabelText("Unit price (₹)"), { target: { value: "10.50" } });
  fireEvent.click(screen.getByRole("button", { name: "Generate Bill" }));

  await waitFor(() => {
    expect(createPharmacyBill).toHaveBeenCalledWith({
      patientId: "patient-1",
      items: [{ medicationId: "medication-1", quantity: 2, unitPrice: 10.5 }],
    });
  });
  await screen.findAllByText("PH-000001");
  expect(screen.getAllByText("PH-000001")).toHaveLength(2);
  expect(screen.getAllByText("₹21.00")).toHaveLength(3);
});
