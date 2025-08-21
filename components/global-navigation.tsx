"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/components/auth-provider"
import { useApp } from "@/components/app-provider"
import { usePathname } from "next/navigation"
import { ShoppingCart, Home, User, LogIn } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"

export function GlobalNavigation() {
  const { user } = useAuth()
  const { cart } = useApp()
  const pathname = usePathname()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 2000) // Esperar 2 segundos para que termine el loading

    return () => clearTimeout(timer)
  }, [pathname])

  useEffect(() => {
    setIsLoading(true)
  }, [pathname])

  const hideNavigation = ["/login", "/register", "/admin"].includes(pathname) || isLoading

  if (hideNavigation) {
    return null
  }

  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border px-4 py-2 shadow-lg z-40">
      <div className="flex justify-around">
        <Link href="/">
          <Button
            variant="ghost"
            className={`flex flex-col items-center gap-1 ${pathname === "/" ? "text-accent" : "text-muted-foreground"}`}
          >
            <Home className="w-5 h-5" />
            <span className="text-xs">Inicio</span>
          </Button>
        </Link>

        <Link href="/checkout">
          <Button
            variant="ghost"
            className={`flex flex-col items-center gap-1 relative ${
              pathname === "/checkout" ? "text-accent" : "text-muted-foreground"
            }`}
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="text-xs">Carrito</span>
            {cartItemsCount > 0 && (
              <Badge className="absolute -top-1 -right-1 w-4 h-4 rounded-full p-0 flex items-center justify-center bg-destructive text-xs">
                {cartItemsCount}
              </Badge>
            )}
          </Button>
        </Link>

        {user ? (
          <Link href="/profile">
            <Button
              variant="ghost"
              className={`flex flex-col items-center gap-1 ${
                pathname === "/profile" ? "text-accent" : "text-muted-foreground"
              }`}
            >
              <User className="w-5 h-5" />
              <span className="text-xs">Perfil</span>
            </Button>
          </Link>
        ) : (
          <Link href="/login">
            <Button
              variant="ghost"
              className="flex flex-col items-center gap-1 text-muted-foreground hover:text-accent"
            >
              <LogIn className="w-5 h-5" />
              <span className="text-xs">Ingresar</span>
            </Button>
          </Link>
        )}
      </div>
    </nav>
  )
}
