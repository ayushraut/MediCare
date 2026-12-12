import {
  login as loginRequest,
  register as registerRequest,
  requestPasswordReset as requestPasswordResetRequest,
  resetPassword as resetPasswordRequest,
} from "../api/authApi";
import useApiRequest from "./useApiRequest";

const useAuthApi = () => {
  const login = useApiRequest(loginRequest, "Server error, try again");
  const register = useApiRequest(registerRequest, "Server error, try again");
  const requestPasswordReset = useApiRequest(requestPasswordResetRequest, "Server error, try again");
  const resetPassword = useApiRequest(resetPasswordRequest, "Server error, try again");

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
