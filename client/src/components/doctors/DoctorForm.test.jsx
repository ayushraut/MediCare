import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import DoctorForm from "./DoctorForm";

test("filters digits from doctor names and non-digits from mobile numbers", async () => {
  const onSubmit = jest.fn();
  render(<DoctorForm onSubmit={onSubmit} submitText="Add Doctor" />);

  fireEvent.change(screen.getByLabelText(/First Name/), {
    target: { value: "Anita123" },
  });
  fireEvent.change(screen.getByLabelText(/Surname/), {
    target: { value: "Shah4" },
  });
  fireEvent.change(screen.getByLabelText(/Mobile/), {
    target: { value: "987a6543210" },
  });
  fireEvent.change(screen.getByLabelText(/Email/), {
    target: { value: "anita@example.com" },
  });

  expect(screen.getByLabelText(/First Name/)).toHaveValue("Anita");
  expect(screen.getByLabelText(/Surname/)).toHaveValue("Shah");
  expect(screen.getByLabelText(/Mobile/)).toHaveValue("9876543210");

  fireEvent.click(screen.getByRole("button", { name: "Add Doctor" }));
  await waitFor(() => {
    expect(onSubmit).toHaveBeenCalledWith({
      drName: "Anita",
      drSurname: "Shah",
      drMobile: "9876543210",
      drEmail: "anita@example.com",
    });
  });
});

test("validates required doctor fields with the useFormik Yup schema", async () => {
  const onSubmit = jest.fn();
  render(<DoctorForm onSubmit={onSubmit} submitText="Add Doctor" />);

  fireEvent.click(screen.getByRole("button", { name: "Add Doctor" }));

  expect(await screen.findByText("First name is required")).toBeInTheDocument();
  expect(screen.getByText("Surname is required")).toBeInTheDocument();
  expect(screen.getByText("Enter a 10 digit mobile number")).toBeInTheDocument();
  expect(screen.getByText("Enter a valid email")).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});
