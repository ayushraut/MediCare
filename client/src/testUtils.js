import { render as renderComponent } from "@testing-library/react";
import SnackbarProvider from "./context/SnackbarContext";

export * from "@testing-library/react";

export const render = (ui, options) =>
  renderComponent(ui, { wrapper: SnackbarProvider, ...options });
