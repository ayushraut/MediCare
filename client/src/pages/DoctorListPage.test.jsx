import { fireEvent, render, screen, waitFor } from "../testUtils";
import { getDoctors } from "../api/doctorApi";
import DoctorListPage from "./DoctorListPage";

jest.mock("react-router-dom", () => {
  const React = jest.requireActual("react");
  return {
    Link: ({ to, ...props }) => React.createElement("a", { href: to, ...props }),
  };
});

jest.mock("../api/doctorApi", () => ({
  getDoctors: jest.fn(),
  deleteDoctor: jest.fn(),
}));

test("filters doctors using all entered doctor fields", async () => {
  getDoctors.mockResolvedValue([
      {
        _id: "1",
        drName: "Anita",
        drSurname: "Shah",
        drMobile: "9876543210",
        drEmail: "anita@example.com",
      },
      {
        _id: "2",
        drName: "Anita",
        drSurname: "Shah",
        drMobile: "9999999999",
        drEmail: "anita.other@example.com",
      },
    ]);

  render(<DoctorListPage />);

  expect(screen.getByRole("link", { name: "Back to Home" })).toHaveAttribute("href", "/");
  expect(screen.queryByText("9876543210")).not.toBeInTheDocument();

  fireEvent.change(document.querySelector('[name="drName"]'), {
    target: { value: "anit123" },
  });
  fireEvent.change(document.querySelector('[name="drSurname"]'), {
    target: { value: "SHAH" },
  });
  fireEvent.change(document.querySelector('[name="drMobile"]'), {
    target: { value: "987a6" },
  });
  fireEvent.change(document.querySelector('[name="drEmail"]'), {
    target: { value: "EXAMPLE.COM" },
  });
  fireEvent.click(screen.getByRole("button", { name: /search/i }));

  await waitFor(() => {
    expect(screen.getAllByRole("link", { name: /Edit Dr\./ })).toHaveLength(2);
  });
  expect(screen.getByRole("status")).toHaveTextContent("Doctor search complete. Results are shown below.");
  expect(document.querySelector('[name="drName"]')).toHaveValue("anit");
  expect(document.querySelector('[name="drMobile"]')).toHaveValue("9876");
  expect(screen.getAllByText("9876543210")).toHaveLength(2);
  expect(screen.queryByText("9999999999")).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /clear/i }));
  await waitFor(() => {
    expect(screen.queryByText("9876543210")).not.toBeInTheDocument();
  });
});
