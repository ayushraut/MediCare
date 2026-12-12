import { act, renderHook, screen } from "../testUtils";
import SnackbarProvider from "../context/SnackbarContext";
import useApiRequest from "./useApiRequest";

test("shows API failures as warning snackbars", async () => {
  const requestError = { response: { data: { message: "Could not load records." } } };
  const request = jest.fn().mockRejectedValue(requestError);
  const wrapper = ({ children }) => <SnackbarProvider>{children}</SnackbarProvider>;
  const { result } = renderHook(() => useApiRequest(request, "Request failed"), { wrapper });

  await act(async () => {
    await expect(result.current.execute()).rejects.toBe(requestError);
  });

  expect(screen.getByRole("alert")).toHaveClass("alert-warning");
  expect(screen.getByRole("alert")).toHaveTextContent("Could not load records.");
});
