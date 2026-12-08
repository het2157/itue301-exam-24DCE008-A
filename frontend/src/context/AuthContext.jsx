import { createContext, useCallback, useContext, useState } from 'react'
import { api } from '../services/api'

const AuthContext = createContext(null)
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('swiftparcel')) || {} }
    catch { return {} }
  })
  async function login(email, password, requiredRole) {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } })
    if (requiredRole && data.role !== requiredRole) throw new Error('Use your delivery agent account to open the agent panel.')
    sessionStorage.setItem('swiftparcel', JSON.stringify(data))
    setSession(data)
  }
  const logout = useCallback(() => {
    sessionStorage.removeItem('swiftparcel')
    setSession({})
  }, [])
  return <AuthContext.Provider value={{ ...session, login, logout }}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
