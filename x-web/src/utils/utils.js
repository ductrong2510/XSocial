import axios from 'axios'
import { formatDistanceToNowStrict } from 'date-fns'

export const isAxiosError = (error) => {
  return axios.isAxiosError(error)
}

export const isAxiosUnprocessableEntity = (error) => {
  return axios.isAxiosError(error) && error.response?.status === 422
}

export const isAxiosUnauthorizedError = (error) => {
  return axios.isAxiosError(error) && error.response?.status === 401
}

export const isExpiredAccessToken = (error) => {
  return isAxiosUnauthorizedError(error) && error.response?.data.message === 'jwt expired'
}

export function formatJoinDate(isoString) {
  const date = new Date(isoString)
  const month = date.toLocaleString('vi-VN', { month: 'numeric' })
  const year = date.getFullYear()
  return `Tham gia tháng ${month} năm ${year}`
}

export function shortTimeAgoWithDateFns(date) {
  const result = formatDistanceToNowStrict(new Date(date), {
    addSuffix: false,
    roundingMethod: 'floor'
  })
  const [value, unit] = result.split(' ')
  const unitMap = {
    seconds: 's',
    second: 's',
    minutes: 'min',
    minute: 'min',
    hours: 'h',
    hour: 'h',
    days: 'd',
    day: 'd',
    months: 'mo',
    month: 'mo',
    years: 'y',
    year: 'y'
  }
  return `${value}${unitMap[unit] || unit}`
}

export const getHashtagsFromContent = (text) => {
  const hashtagRegex = /#[\p{L}0-9_]+/gu
  const hashtags = text.match(hashtagRegex)
  if (!hashtags) {
    return []
  }
  return hashtags.map((hashtag) => hashtag.slice(1))
}

export const removeHashtagSymbol = (text) => {
  const hashtagRegex = /#[\p{L}0-9_]+/gu
  return text.replace(hashtagRegex, (match) => match.slice(1))
}
