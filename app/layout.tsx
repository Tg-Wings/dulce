import type React from "react"
import type { Metadata } from "next"
import { Space_Grotesk, DM_Sans } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/components/auth-provider"
import { AppProvider } from "@/components/app-provider"
import { PWAInstallPrompt } from "@/components/pwa-install-prompt"
import { Toaster } from "@/components/ui/toaster"
import { GlobalNavigation } from "@/components/global-navigation"
import { MobileOnlyWrapper } from "@/components/mobile-only-wrapper"

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
})

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dm-sans",
})

export const metadata: Metadata = {
  title: "Dulce Élite - Pastelería Artesanal Premium | Lima, Perú",
  description:
    "La pastelería más elegante de Lima con entrega a domicilio. Tortas gourmet, cupcakes artesanales y postres de alta calidad. Envío gratis en pedidos mayores a S/ 100. Ordena ahora y disfruta de nuestros sabores únicos.",
  keywords:
    "pastelería Lima, tortas artesanales, cupcakes gourmet, postres premium, delivery Lima, tortas personalizadas, pastelería online Perú, dulces artesanales, repostería fina",
  authors: [{ name: "Dulce Élite" }],
  creator: "Dulce Élite",
  publisher: "Dulce Élite",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  generator: "Next.js",
  applicationName: "Dulce Élite",
  referrer: "origin-when-cross-origin",
  category: "food",
  classification: "Pastelería y Repostería",
  manifest: "/manifest.json",
  themeColor: "#FF6F61",
  colorScheme: "light",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "es_PE",
    url: "https://dulce-elite.vercel.app",
    siteName: "Dulce Élite",
    title: "Dulce Élite - Pastelería Artesanal Premium | Lima, Perú",
    description:
      "La pastelería más elegante de Lima con entrega a domicilio. Tortas gourmet, cupcakes artesanales y postres de alta calidad.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Dulce Élite - Pastelería Artesanal Premium",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dulce Élite - Pastelería Artesanal Premium",
    description:
      "La pastelería más elegante de Lima con entrega a domicilio. Tortas gourmet y postres de alta calidad.",
    images: ["/og-image.png"],
    creator: "@dulceelite",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Dulce Élite",
    startupImage: ["/apple-touch-startup-image-768x1004.png", "/apple-touch-startup-image-1536x2008.png"],
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
    "apple-mobile-web-app-title": "Dulce Élite",
    "application-name": "Dulce Élite",
    "msapplication-TileColor": "#FF6F61",
    "msapplication-config": "/browserconfig.xml",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${spaceGrotesk.variable} ${dmSans.variable}`}>
      <head>
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/android-chrome-192x192.png" />
        <link rel="icon" type="image/png" sizes="512x512" href="/android-chrome-512x512.png" />
        <link rel="mask-icon" href="/safari-pinned-tab.png" color="#FF6F61" />

        <meta name="geo.region" content="PE-LIM" />
        <meta name="geo.placename" content="Lima, Perú" />
        <meta name="geo.position" content="-12.046374;-77.042793" />
        <meta name="ICBM" content="-12.046374, -77.042793" />

        {/* Schema.org structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Bakery",
              name: "Dulce Élite",
              description: "Pastelería artesanal premium en Lima, Perú",
              url: "https://dulce-elite.vercel.app",
              logo: "https://dulce-elite.vercel.app/icon-512x512.png",
              image: "https://dulce-elite.vercel.app/og-image.png",
              telephone: "+51-1-234-5678",
              address: {
                "@type": "PostalAddress",
                streetAddress: "Av. Principal 123",
                addressLocality: "Lima",
                addressRegion: "Lima",
                postalCode: "15001",
                addressCountry: "PE",
              },
              geo: {
                "@type": "GeoCoordinates",
                latitude: -12.046374,
                longitude: -77.042793,
              },
              openingHours: "Mo-Su 09:00-22:00",
              servesCuisine: "Desserts",
              priceRange: "$$",
              acceptsReservations: false,
              takeaway: true,
              delivery: true,
            }),
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <MobileOnlyWrapper>
          <AuthProvider>
            <AppProvider>
              {children}
              <GlobalNavigation />
              <PWAInstallPrompt />
              <Toaster />
            </AppProvider>
          </AuthProvider>
        </MobileOnlyWrapper>
      </body>
    </html>
  )
}
