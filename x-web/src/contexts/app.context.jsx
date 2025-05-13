import { useState } from 'react'
import { createContext } from 'react'
import { getProfileFromLS } from '@/utils/auth'

const intitialContext = {
  isAuthenticated: Boolean(getProfileFromLS()),
  setIsAuthenticated: () => null,
  profile: getProfileFromLS(),
  setProfile: () => null,
  reset: () => null
}

export const AppContext = createContext(intitialContext)

export default function AppProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(intitialContext.isAuthenticated)
  const [profile, setProfile] = useState(intitialContext.profile)
  const reset = () => {
    setIsAuthenticated(false)
    setProfile(null)
  }

  return <AppContext value={{ isAuthenticated, setIsAuthenticated, profile, setProfile, reset }}>{children}</AppContext>
}
