import http from '@/utils/http'

export const URL_GETME = 'users/me'
export const URL_UPDATE_PROFILE = 'users/update-me'
export const URL_USER = 'users/'
export const URL_RESEND_VERIFY_EMAIL = 'users/resend-verify-email'

const userApi = {
  getMe() {
    return http.get(URL_GETME)
  },
  updateProfile(body) {
    return http.patch(URL_UPDATE_PROFILE, body)
  },
  getUserProfile(username) {
    return http.get(URL_USER + username)
  },
  follow(user_id) {
    return http.post(URL_USER + user_id)
  },
  unfollow(user_id) {
    return http.delete(URL_USER + user_id)
  },
  resendVerifyEmail() {
    return http.post(URL_RESEND_VERIFY_EMAIL)
  }
}

export default userApi
