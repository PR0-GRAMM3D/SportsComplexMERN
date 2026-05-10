import { createContext, useContext, useState, useEffect } from 'react'
import API from '../api/axios'

const AuthContext = createContext(null)

/**
 * AuthProvider holds the logged-in user and exposes login / register / logout.
 *
 * Two distinct login flows are supported because the backend has separate
 * endpoints — regular users go through /auth/login, staff go through
 * /staff/login (which only succeeds when the account has a Staff record).
 * `isStaff` is set by which login fn was called.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  // Tracks whether the active session was created via the staff login endpoint.
  // We use this to gate /staff/* routes in <ProtectedRoute>.
  const [isStaff, setIsStaff] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)

  // On mount, restore the session if a JWT exists. If the token is invalid /
  // expired the /auth/me call fails and we wipe it so the next render shows
  // the login screen instead of an authenticated UI without a real user.
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { setLoading(false); return }
    API.get('/auth/me')
      .then(res => setUser(res.data.user))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false))
  }, [])

  const login = async (username, password) => {
    const { data } = await API.post('/auth/login', { username, password })
    localStorage.setItem('token', data.token)
    setUser(data.user)
    setIsStaff(false)
    return data.user
  }

  const staffLogin = async (username, password) => {
    const { data } = await API.post('/staff/login', { username, password })
    localStorage.setItem('token', data.token)
    setUser(data.user)
    setIsStaff(true)
    setIsAdmin(!!data.staff?.isAdmin)
    return data.user
  }

  const register = async (formData) => {
    const { data } = await API.post('/auth/register', formData)
    localStorage.setItem('token', data.token)
    setUser(data.user)
    setIsStaff(false)
    return data.user
  }

  const logout = () => {
    // We don't await the API call — even if it fails the client should
    // still drop the token locally so the user is effectively logged out.
    API.post('/auth/logout').catch(() => {})
    localStorage.removeItem('token')
    setUser(null)
    setIsStaff(false)
    setIsAdmin(false)
  }

  return (
    <AuthContext.Provider value={{ user, loading, isStaff, isAdmin, login, staffLogin, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
