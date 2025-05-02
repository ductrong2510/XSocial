import http from '~/utils/http'

export const URL_LOGIN = 'users/login'
export const URL_REGISTER = 'users/register'
export const URL_LOGOUT = 'users/logout'
export const URL_REFRESH_TOKEN = 'users/refresh-token'

const authApi = {
  login(body) {
    return http.post(URL_LOGIN, body)
  },
  register(body) {
    return http.post(URL_REGISTER, body)
  }
}

export default authApi
