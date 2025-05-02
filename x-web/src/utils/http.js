import axios from 'axios'
import {
  clearLS,
  getAccessTokenFromLS,
  getRefreshTokenFromLS,
  setAccessTokenToLS,
  setProfileToLS,
  setRefreshTokenToLS
} from './auth'
import { URL_LOGIN, URL_LOGOUT, URL_REGISTER } from '~/apis/auth.api'
import { URL_GETME } from '~/apis/user.api'

class Http {
  constructor() {
    this.accessToken = getAccessTokenFromLS() || ''
    this.refreshToken = getRefreshTokenFromLS() || ''
    this.refreshTokenRequest = null
    this.instance = axios.create({
      baseURL: 'http://localhost:6603',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    })
    this.instance.interceptors.request.use(
      (config) => {
        if (config.headers && this.accessToken) {
          config.headers.Authorization = `Bearer ${this.accessToken}`
        }
        return config
      },
      (error) => {
        return Promise.reject(error)
      }
    )
    this.instance.interceptors.response.use(
      async (response) => {
        const { url } = response.config
        if (url === URL_LOGIN || url === URL_REGISTER) {
          const { access_token, refresh_token } = response.data.result
          this.accessToken = access_token
          this.refreshToken = refresh_token
          setAccessTokenToLS(access_token)
          setRefreshTokenToLS(refresh_token)
          try {
            const meResponse = await this.instance.get(URL_GETME)
            const profile = meResponse.data.result
            if (profile) {
              setProfileToLS(profile)
            }
          } catch (error) {
            console.error('Failed to fetch user profile immediately after login/register:', error)
          }
        } else if (url === URL_LOGOUT) {
          this.accessToken = ''
          this.refreshToken = ''
          clearLS()
        }
        return response
      },
      (error) => {
        return Promise.reject(error)
      }
    )
  }
}

const http = new Http().instance
export default http
