import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./theme.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js"; // navbar toggle sathi
import { AuthProvider } from "./context/AuthContext";
import { FieldConfigProvider } from "./context/FieldConfigContext";

import App from "./App";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <FieldConfigProvider>
          <App />
        </FieldConfigProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);