import { createContext, useContext, useState, type ReactNode } from 'react'
import type { AuthResponse } from '../types'
import { api } from '../api/client'

type Profile = Pick<AuthResponse, 'fullName' | 'email' | 'phone'>

interface AuthContextValue {
  user: AuthResponse | null
  isAdmin: boolean
  login: (identifier: string, password: string) => Promise<AuthResponse>
  register: (data: { fullName: string; email?: string; phone?: string; password: string }) => Promise<AuthResponse>
  updateProfile: (profile: Profile) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthResponse | null>(() => {
    const saved = localStorage.getItem('user')
    return saved && localStorage.getItem('token') ? (JSON.parse(saved) as AuthResponse) : null
  })

  const store = (next: AuthResponse) => {
    localStorage.setItem('token', next.token)
    localStorage.setItem('user', JSON.stringify(next))
    setUser(next)
    return next
  }

  const login = async (identifier: string, password: string) =>
    store((await api.post<AuthResponse>('/auth/login', { identifier, password })).data)

  const register = async (data: { fullName: string; email?: string; phone?: string; password: string }) =>
    store((await api.post<AuthResponse>('/auth/register', data)).data)

  const updateProfile = async (profile: Profile) => {
    const { data } = await api.put<Profile>('/user/profile', profile)
    if (user) store({ ...user, fullName: data.fullName, email: data.email, phone: data.phone })
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isAdmin: user?.role === 'ADMIN', login, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
