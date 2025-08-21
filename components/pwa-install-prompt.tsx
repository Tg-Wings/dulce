"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { X, Download } from "lucide-react"

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showPrompt, setShowPrompt] = useState(false)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)

      setTimeout(() => {
        if (!window.matchMedia("(display-mode: standalone)").matches) {
          const dismissed = localStorage.getItem("pwa-prompt-dismissed")
          if (!dismissed || shouldShowAgain(dismissed)) {
            setShowPrompt(true)
          }
        }
      }, 10000) // 10 segundos en lugar de 30
    }

    window.addEventListener("beforeinstallprompt", handler)

    // Verificar si ya está instalada
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setShowPrompt(false)
    }

    return () => window.removeEventListener("beforeinstallprompt", handler)
  }, [])

  const shouldShowAgain = (dismissed: string) => {
    const dismissedTime = Number.parseInt(dismissed)
    const now = Date.now()
    const hourInMs = 2 * 60 * 60 * 1000 // 2 horas en lugar de 24

    return now - dismissedTime > hourInMs
  }

  const handleInstall = async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice

    if (outcome === "accepted") {
      setShowPrompt(false)
      localStorage.removeItem("pwa-prompt-dismissed")
    }

    setDeferredPrompt(null)
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    localStorage.setItem("pwa-prompt-dismissed", Date.now().toString())
  }

  if (!showPrompt || !deferredPrompt) return null

  return (
    <div className="fixed bottom-20 left-4 right-4 bg-gradient-to-r from-primary to-secondary text-white p-4 rounded-lg shadow-lg z-50 animate-slide-up">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Download className="h-5 w-5" />
          <div>
            <p className="font-semibold text-sm">¡Instalar Dulce Élite!</p>
            <p className="text-xs opacity-90">Acceso rápido desde tu pantalla de inicio</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={handleInstall}
            className="bg-white/20 hover:bg-white/30 text-white border-white/30"
          >
            Instalar
          </Button>
          <Button size="sm" variant="ghost" onClick={handleDismiss} className="text-white hover:bg-white/20">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
