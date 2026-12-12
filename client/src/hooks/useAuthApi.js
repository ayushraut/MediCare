import {
  login as loginRequest,
  register as registerRequest,
  requestPasswordReset as requestPasswordResetRequest,
  resetPassword as resetPasswordRequest,
} from "../api/authApi";
import useTranslation from "./useTranslation";
import useApiRequest from "./useApiRequest";

const useAuthApi = () => {
  const { t } = useTranslation("auth");
  const login = useApiRequest(loginRequest, t("login.requestError"));
  const register = useApiRequest(registerRequest, t("register.requestError"));
  const requestPasswordReset = useApiRequest(requestPasswordResetRequest, t("forgot.requestError"));
  const resetPassword = useApiRequest(resetPasswordRequest, t("reset.requestError"));

  return {
    login: login.execute,
    loginError: login.error,
    loggingIn: login.loading,
    clearLoginError: login.clearError,
    register: register.execute,
    registerError: register.error,
    registering: register.loading,
    clearRegisterError: register.clearError,
    requestPasswordReset: requestPasswordReset.execute,
    passwordResetRequestError: requestPasswordReset.error,
    requestingPasswordReset: requestPasswordReset.loading,
    clearPasswordResetRequestError: requestPasswordReset.clearError,
    resetPassword: resetPassword.execute,
    resetPasswordError: resetPassword.error,
    resettingPassword: resetPassword.loading,
    clearResetPasswordError: resetPassword.clearError,
  };
};

export default useAuthApi;
