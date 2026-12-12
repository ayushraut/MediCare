import { fireEvent, render, screen } from "@testing-library/react";
import InputField from "./InputField";
import SelectField from "./SelectField";

test("uses explicit field props, shows required state, and applies common column sizing", () => {
  const handleChange = jest.fn((event) => event.target.value);
  const handleBlur = jest.fn();

  render(
    <InputField
      column={6}
      label="Medicine Name"
      name="medicineName"
      value="Aspirin"
      onChange={handleChange}
      onBlur={handleBlur}
      required
    />
  );

  const input = screen.getByRole("textbox", { name: "Medicine Name" });

  expect(input).toHaveValue("Aspirin");
  expect(input).toBeRequired();
  expect(input.parentElement).toHaveClass("col-md-6");
  expect(input.labels[0]).toHaveClass("is-required");

  fireEvent.change(input, { target: { name: "medicineName", value: "Ibuprofen" } });
  expect(handleChange.mock.results[0].value).toBe("Ibuprofen");
});

test("shows touched validation errors for shared select fields", () => {
  render(
    <SelectField
      label="Ward"
      name="ward"
      value=""
      onChange={jest.fn()}
      onBlur={jest.fn()}
      error="Choose a ward"
      touched
      required
      options={["General"]}
    />
  );

  const select = screen.getByLabelText("Ward");

  expect(select).toBeRequired();
  expect(select.labels[0]).toHaveClass("is-required");
  expect(screen.getByText("Choose a ward")).toBeInTheDocument();
});
