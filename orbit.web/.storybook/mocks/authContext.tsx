import { fn } from 'storybook/test'
import type { ReactNode } from 'react'

// Stands in for context/authContext (see main.ts): always signed in as the story user, and never touches cookies
export const storyUser = { email: 'ben@example.com' }

export const login = fn(async () => true).mockName('login')
export const logout = fn(async () => undefined).mockName('logout')

export const AuthProvider = ({ children }: { children: ReactNode }) => children

export const useAuth = () => ({ isAuthenticated: true, user: storyUser, login, logout })
