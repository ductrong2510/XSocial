import http from '~/utils/http'

export const URL_GETME = 'users/me'

const userApi = {
  getMe() {
    return http.get(URL_GETME)
  }
}

export default userApi
