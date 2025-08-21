"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Smartphone, Monitor } from "lucide-react"

interface MobileOnlyWrapperProps {
  children: React.ReactNode
}

export function MobileOnlyWrapper({ children }: MobileOnlyWrapperProps) {
  const [isMobile, setIsMobile] = useState(true)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkDevice = () => {
      const userAgent = navigator.userAgent.toLowerCase()
      const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent)
      const isSmallScreen = window.innerWidth <= 768

      setIsMobile(isMobileDevice || isSmallScreen)
      setIsLoading(false)
    }

    checkDevice()
    window.addEventListener("resize", checkDevice)

    return () => window.removeEventListener("resize", checkDevice)
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Cargando Dulce Élite...</p>
        </div>
      </div>
    )
  }

  if (!isMobile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center p-6">
        <div className="max-w-md mx-auto text-center space-y-6 bg-white rounded-2xl p-8 shadow-xl">
          <div className="relative">
            <Monitor className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <Smartphone className="h-8 w-8 text-primary absolute -bottom-2 -right-2 bg-white rounded-full p-1 shadow-lg" />
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl font-bold text-gray-900">📱 App Móvil Exclusiva</h1>
            <p className="text-gray-600 leading-relaxed">
              <strong>Dulce Élite</strong> está diseñada exclusivamente para dispositivos móviles para brindarte la
              mejor experiencia de pedidos.
            </p>
          </div>

          <div className="bg-primary/5 rounded-xl p-4 space-y-2">
            <h3 className="font-semibold text-primary">¿Cómo acceder?</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>📱 Abre desde tu teléfono móvil</li>
              <li>📲 Instala la app desde tu navegador</li>
              <li>🍰 Disfruta de nuestros deliciosos postres</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              Escanea el QR desde tu móvil o visita:
              <br />
              <span className="font-mono text-primary">dulce-elite.vercel.app</span>
            </p>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
