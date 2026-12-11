import { fireEvent, render, screen } from "@testing-library/react";
import AppModal from "./AppModal";

test("confirmation dialog provides cancel and confirm actions", () => {
  const onConfirm = jest.fn();
  const onCancel = jest.fn();

  render(
    <AppModal
      title="Delete Ward"
      message="Ward 1"
      confirmText="Delete"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );

  fireEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(onConfirm).toHaveBeenCalledTimes(1);

  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onCancel).toHaveBeenCalledTimes(1);
});

test("alert dialog shows its message and closes", () => {
  const onClose = jest.fn();

  render(
    <AppModal
      variant="alert"
      title="Unable to save"
      message="Please try again"
      onClose={onClose}
    />
  );

  expect(screen.getByText("Please try again")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(onClose).toHaveBeenCalledTimes(1);
});
