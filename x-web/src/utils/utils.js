import axios from 'axios'

export const isAxiosError = (error) => {
  return axios.isAxiosError(error)
}

export const isAxiosUnprocessableEntity = (error) => {
  return axios.isAxiosError(error) && error.response?.status === 422
}
