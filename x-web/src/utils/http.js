import axios from 'axios'
import {
  clearLS,
  getAccessTokenFromLS,
  getRefreshTokenFromLS,
  setAccessTokenToLS,
  setProfileToLS,
  setRefreshTokenToLS
} from './auth'
import { URL_LOGIN, URL_LOGOUT, URL_REFRESH_TOKEN, URL_REGISTER } from '@/apis/auth.api'
import { URL_GETME } from '@/apis/user.api'
import { isExpiredAccessToken } from './utils'
import { toast } from 'react-toastify'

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
        if (!error.response) {
          toast.error('Network error or server is unreachable.')
          return Promise.reject(error)
        }
        const config = error.config || {}
        const { url } = config
        if (isExpiredAccessToken(error) && url !== URL_REFRESH_TOKEN) {
          this.refreshTokenRequest = this.refreshTokenRequest
            ? this.refreshTokenRequest
            : this.handleRefreshToken().finally(() => {
                this.refreshTokenRequest = null
              })
          return this.refreshTokenRequest.then((access_token) => {
            if (config.headers) config.headers.Authorization = `Bearer ${access_token}`
            return this.instance(config)
          })
        }
        if (error.response?.status !== 422) {
          const data = error.response?.data
          const message = data.message || error.message
          toast.error(message)
        }
        return Promise.reject(error)
      }
    )
  }

  handleRefreshToken = () => {
    return this.instance
      .post(URL_REFRESH_TOKEN, {
        refresh_token: this.refreshToken
      })
      .then((res) => {
        const { access_token, refresh_token } = res.data.result
        this.accessToken = access_token
        this.refreshToken = refresh_token
        setRefreshTokenToLS(refresh_token)
        setAccessTokenToLS(access_token)
        return access_token
      })
      .catch((err) => {
        clearLS()
        this.accessToken = ''
        this.refreshToken = ''
        throw err
      })
  }
}

const http = new Http().instance
export default http
