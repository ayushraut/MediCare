import { fireEvent, render, screen } from "../testUtils";
import useSnackbar from "../hooks/useSnackbar";

const SnackbarActions = () => {
  const { showSnackbar } = useSnackbar();

  return (
    <div>
      <button onClick={() => showSnackbar("Saved successfully.")}>Show success</button>
      <button onClick={() => showSnackbar("Could not save.", "warning")}>Show warning</button>
    </div>
  );
};

test("shows success and warning messages with distinct accessible styles", () => {
  render(<SnackbarActions />);

  fireEvent.click(screen.getByRole("button", { name: "Show success" }));
  expect(screen.getByRole("status")).toHaveClass("alert-success");
  expect(screen.getByText("Saved successfully.")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Show warning" }));
  expect(screen.getByRole("alert")).toHaveClass("alert-warning");
  expect(screen.getByText("Could not save.")).toBeInTheDocument();
});
