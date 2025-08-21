"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

interface User {
  id: string
  email: string
  name: string
  phone?: string
  role: "customer" | "admin"
  addresses: Address[]
  createdAt: string
}

interface Address {
  id: string
  name: string
  street: string
  district: string
  city: string
  reference?: string
  isDefault: boolean
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  register: (data: RegisterData) => Promise<boolean>
  logout: () => void
  loading: boolean
  addAddress: (address: Omit<Address, "id">) => void
  updateAddress: (id: string, address: Partial<Address>) => void
  deleteAddress: (id: string) => void
}

interface RegisterData {
  email: string
  password: string
  name: string
  phone?: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem("dulce-elite-user")
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true)

    try {
      // Get registered users
      const registeredUsers = JSON.parse(localStorage.getItem("dulce-elite-users") || "[]")

      // Default admin and demo users
      const defaultUsers: User[] = [
        {
          id: "admin",
          email: "admin@dulceelite.com",
          name: "Administrador",
          role: "admin",
          addresses: [],
          createdAt: new Date().toISOString(),
        },
        {
          id: "demo",
          email: "cliente@gmail.com",
          name: "Cliente Demo",
          role: "customer",
          addresses: [
            {
              id: "1",
              name: "Casa",
              street: "Av. Javier Prado 1234",
              district: "San Isidro",
              city: "Lima",
              reference: "Edificio azul, piso 5",
              isDefault: true,
            },
          ],
          createdAt: new Date().toISOString(),
        },
      ]

      const allUsers = [...defaultUsers, ...registeredUsers]

      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const foundUser = allUsers.find((u) => u.email === email)
      if (foundUser && password === "123456") {
        setUser(foundUser)
        localStorage.setItem("dulce-elite-user", JSON.stringify(foundUser))
        setLoading(false)
        return true
      }

      setLoading(false)
      return false
    } catch (error) {
      setLoading(false)
      return false
    }
  }

  const register = async (data: RegisterData): Promise<boolean> => {
    setLoading(true)

    try {
      // Check if user already exists
      const existingUsers = JSON.parse(localStorage.getItem("dulce-elite-users") || "[]")
      const userExists = existingUsers.find((u: User) => u.email === data.email)

      if (userExists) {
        setLoading(false)
        return false
      }

      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const newUser: User = {
        id: Date.now().toString(),
        email: data.email,
        name: data.name,
        phone: data.phone,
        role: "customer",
        addresses: [],
        createdAt: new Date().toISOString(),
      }

      // Save to users list
      const updatedUsers = [...existingUsers, newUser]
      localStorage.setItem("dulce-elite-users", JSON.stringify(updatedUsers))

      // Set as current user
      setUser(newUser)
      localStorage.setItem("dulce-elite-user", JSON.stringify(newUser))
      setLoading(false)
      return true
    } catch (error) {
      setLoading(false)
      return false
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("dulce-elite-user")
  }

  const addAddress = (address: Omit<Address, "id">) => {
    if (!user) return

    const newAddress: Address = {
      ...address,
      id: Date.now().toString(),
    }

    const updatedUser = {
      ...user,
      addresses: [...user.addresses, newAddress],
    }

    setUser(updatedUser)
    localStorage.setItem("dulce-elite-user", JSON.stringify(updatedUser))
  }

  const updateAddress = (id: string, addressUpdate: Partial<Address>) => {
    if (!user) return

    const updatedUser = {
      ...user,
      addresses: user.addresses.map((addr) => (addr.id === id ? { ...addr, ...addressUpdate } : addr)),
    }

    setUser(updatedUser)
    localStorage.setItem("dulce-elite-user", JSON.stringify(updatedUser))
  }

  const deleteAddress = (id: string) => {
    if (!user) return

    const updatedUser = {
      ...user,
      addresses: user.addresses.filter((addr) => addr.id !== id),
    }

    setUser(updatedUser)
    localStorage.setItem("dulce-elite-user", JSON.stringify(updatedUser))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        loading,
        addAddress,
        updateAddress,
        deleteAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
