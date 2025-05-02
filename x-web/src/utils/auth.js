export const localStorageEventTarget = new EventTarget()

export const getAccessTokenFromLS = () => localStorage.getItem('access_token')

export const getRefreshTokenFromLS = () => localStorage.getItem('refresh_token')

export const setAccessTokenToLS = (access_token) => localStorage.setItem('access_token', access_token)

export const setRefreshTokenToLS = (refresh_token) => localStorage.setItem('refresh_token', refresh_token)

export const setProfileToLS = (user) => {
  const profile = JSON.stringify(user)
  localStorage.setItem('profile', profile)
}

export const getProfileFromLS = () => {
  const profile = localStorage.getItem('profile')
  return profile ? JSON.parse(profile) : null
}

export const clearLS = () => {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  localStorage.removeItem('profile')
  const clearLSEvent = new Event('clearLS')
  localStorageEventTarget.dispatchEvent(clearLSEvent)
}
