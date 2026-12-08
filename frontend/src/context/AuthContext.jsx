import { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../services/api.js'
import AuthContext from './authContext.js'

const TOKEN_KEY = 'medislot_token'
const USER_KEY = 'medislot_user'

function readSavedAuth() {
  const token = localStorage.getItem(TOKEN_KEY)
  const savedUser = localStorage.getItem(USER_KEY)

  if (!token || !savedUser) {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    return { token: null, user: null }
  }

  try {
    return { token, user: JSON.parse(savedUser) }
  } catch {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    return { token: null, user: null }
  }
}

export function AuthProvider({ children }) {
  const [savedAuth] = useState(readSavedAuth)
  const [token, setToken] = useState(savedAuth.token)
  const [user, setUser] = useState(savedAuth.user)

  const saveAuth = useCallback((authData) => {
    localStorage.setItem(TOKEN_KEY, authData.token)
    localStorage.setItem(USER_KEY, JSON.stringify(authData.user))
    setToken(authData.token)
    setUser(authData.user)
  }, [])

  const login = useCallback(async (credentials) => {
    const response = await api.post('/auth/login', credentials)
    saveAuth({ token: response.data.token, user: response.data.user })
    return response.data
  }, [saveAuth])

  const register = useCallback(async (details) => {
    const response = await api.post('/auth/register', details)
    saveAuth({ token: response.data.token, user: response.data.user })
    return response.data
  }, [saveAuth])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    window.addEventListener('medislot:unauthorized', logout)
    return () => window.removeEventListener('medislot:unauthorized', logout)
  }, [logout])

  const value = useMemo(() => ({
    user,
    token,
    role: user?.role || null,
    login,
    register,
    logout,
  }), [user, token, login, register, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

