import { Routes, Route, Link } from "react-router-dom";
import Layout from "./components/common/Layout";
import ProtectedRoute from "./components/common/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import HomePage from "./pages/HomePage";
import PatientSearchPage from "./pages/PatientSearchPage";
import AddPatientPage from "./pages/AddPatientPage";
import PatientDetailPage from "./pages/PatientDetailPage";
import CustomizePage from "./pages/CustomizePage";
import CustomizeFormPage from "./pages/CustomizeFormPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import useTranslation from "./hooks/useTranslation";
import SnackbarProvider from "./context/SnackbarContext";

// NEW: doctor pages
import DoctorListPage from "./pages/DoctorListPage";
import AddDoctorPage from "./pages/AddDoctorPage";
import EditDoctorPage from "./pages/EditDoctorPage";
import WardPage from "./pages/WardPage";
import PharmacyPage from "./pages/PharmacyPage";

const NotFound = () => {
  const { t } = useTranslation("common");
  return (
    <div className="text-center py-5">
      <h2>{t("notFoundTitle")}</h2>
      <Link to="/" className="btn btn-brand mt-3">{t("goHome")}</Link>
    </div>
  );
}

const App = () => {
  return (
    <SnackbarProvider>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Login shivay open hot nahit */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="patients" element={<PatientSearchPage />} />
            <Route path="patients/add" element={<AddPatientPage />} />
            <Route path="patients/:id" element={<PatientDetailPage />} />
            <Route path="wards" element={<WardPage />} />
            <Route path="pharmacy" element={<PharmacyPage />} />

            {/* NEW: doctor routes */}
            <Route path="doctors" element={<DoctorListPage />} />
            <Route path="doctors/add" element={<AddDoctorPage />} />
            <Route path="doctors/edit/:id" element={<EditDoctorPage />} />

            <Route path="customize" element={<CustomizePage />} />
            <Route path="customize/:formKey" element={<CustomizeFormPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </SnackbarProvider>
  );
}

export default App;
