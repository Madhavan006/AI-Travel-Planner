import React, { createContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '@/services/api'
import type { User } from '@/types'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, name: string) => Promise<void>
  logout: () => Promise<void>
  updateUser: (data: Partial<User>) => Promise<void>
  getToken: () => string | null
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const syncUser = useCallback(async (token: string) => {
    try {
      localStorage.setItem('authToken', token)
      const data = await authApi.getMe()
      const u = data.user || data
      setUser(u)
      localStorage.setItem('user', JSON.stringify(u))
    } catch {
      localStorage.removeItem('authToken')
      localStorage.removeItem('user')
      setUser(null)
    }
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('authToken')
    if (token) {
      syncUser(token).finally(() => setLoading(false))
    } else {
      const storedUser = localStorage.getItem('user')
      if (storedUser) {
        try { setUser(JSON.parse(storedUser)) } catch {}
      }
      setLoading(false)
    }
  }, [syncUser])

  const login = async (email: string, password: string) => {
    const data = await authApi.login({ email, password })
    const token = data.access_token
    await syncUser(token)
  }

  const signup = async (email: string, password: string, name: string) => {
    const data = await authApi.signup({ email, password, name })
    const token = data.access_token
    await syncUser(token)
  }

  const logout = async () => {
    setUser(null)
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
  }

  const updateUserData = async (data: Partial<User>) => {
    const res = await authApi.updateProfile(data)
    const u = res.user || res
    setUser(u)
    localStorage.setItem('user', JSON.stringify(u))
  }

  const getToken = (): string | null => {
    return localStorage.getItem('authToken')
  }

  return (
    <AuthContext.Provider
      value={{
        user, loading,
        login, signup, logout,
        updateUser: updateUserData, getToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}