import http from '@/utils/http'

export const URL_LOGIN = 'users/login'
export const URL_REGISTER = 'users/register'
export const URL_LOGOUT = 'users/logout'
export const URL_REFRESH_TOKEN = 'users/refresh-token'
export const URL_FORGOT_PASSWORD = 'users/forgot-password'
export const URL_VERIFY_FORGOT_PASSWORD = 'users/verify-forgot-password'
export const URL_RESET_PASSWORD = 'users/reset-password'
export const URL_VERIFY_EMAIL = 'users/verify-email'
export const URL_RESEND_VERIFY_EMAIL = 'users/resend-verify-email'

const authApi = {
  login(body) {
    return http.post(URL_LOGIN, body)
  },
  register(body) {
    return http.post(URL_REGISTER, body)
  },
  logout(body) {
    return http.post(URL_LOGOUT, body)
  },
  forgotPassword(forgot_password_token) {
    return http.post(URL_FORGOT_PASSWORD, { forgot_password_token })
  },
  verifyForgotPassword(body) {
    return http.post(URL_FORGOT_PASSWORD, body)
  },
  resetPassword(body) {
    return http.post(URL_FORGOT_PASSWORD, body)
  },
  verifyEmail(email_verify_token) {
    return http.post(URL_VERIFY_EMAIL, { email_verify_token })
  },
  resendVerifyEmail() {
    return http(URL_RESEND_VERIFY_EMAIL)
  }
}

export default authApi
