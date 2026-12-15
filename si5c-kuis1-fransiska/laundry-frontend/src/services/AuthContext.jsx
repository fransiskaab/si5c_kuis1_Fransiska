import { useMemo, useState } from 'react'
import { setAccessToken } from './api'
import { AuthContext } from './authState'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)

  const value = useMemo(() => ({
    user: session?.user ?? null,
    token: session?.token ?? null,
    login: (loginSession) => {
      setAccessToken(loginSession.token)
      setSession(loginSession)
    },
    logout: () => {
      setAccessToken(null)
      setSession(null)
    },
  }), [session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
