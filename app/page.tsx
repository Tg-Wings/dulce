"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/components/auth-provider"
import { useApp } from "@/components/app-provider"
import { ShoppingCart, Search, MapPin, Star, Plus, Minus, Heart, User, Clock, LogIn, Settings } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

const categories = ["Todas", "Tortas", "Cheesecakes", "Cupcakes", "Bocaditos", "Postres Gourmet"]

const stores = [
  { id: 1, name: "San Isidro", address: "Av. Conquistadores 456", phone: "(01) 421-5678" },
  { id: 2, name: "Miraflores", address: "Av. Larco 789", phone: "(01) 445-9012" },
  { id: 3, name: "San Borja", address: "Av. San Luis 321", phone: "(01) 476-3456" },
  { id: 4, name: "Surco", address: "Av. Benavides 654", phone: "(01) 434-7890" },
]

export default function BakeryApp() {
  const { user } = useAuth()
  const { products, cart, addToCart, removeFromCart, updateCartQuantity } = useApp()
  const router = useRouter()
  const [showSplash, setShowSplash] = useState(true)
  const [currentView, setCurrentView] = useState("home")
  const [selectedCategory, setSelectedCategory] = useState("Todas")
  const [searchQuery, setSearchQuery] = useState("")
  const [favorites, setFavorites] = useState<string[]>([])
  const [selectedStore, setSelectedStore] = useState(stores[0])
  const [showStoreSelector, setShowStoreSelector] = useState(false)

  const [currentSlide, setCurrentSlide] = useState(0)

  const carouselImages = [
    {
      image: "/chocolate-ganache-cake.png",
      title: "Tortas Artesanales",
      subtitle: "Hechas con amor y los mejores ingredientes",
    },
    {
      image: "/red-velvet-cake.png",
      title: "Red Velvet Premium",
      subtitle: "El clásico americano que conquista corazones",
    },
    {
      image: "/colorful-cupcakes.png",
      title: "Cupcakes Gourmet",
      subtitle: "Pequeñas obras de arte para endulzar tu día",
    },
  ]

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselImages.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  const handleAddToCart = (product: any) => {
    addToCart(product, 1)
  }

  const handleRemoveFromCart = (productId: string) => {
    removeFromCart(productId)
  }

  const updateQuantity = (productId: string, quantity: number) => {
    updateCartQuantity(productId, quantity)
  }

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) => (prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]))
  }

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "Todas" || product.category.toLowerCase() === selectedCategory.toLowerCase()
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch && product.available
  })

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const processOrder = () => {
    if (cart.length === 0) return

    if (!user) {
      router.push("/login")
      return
    }

    router.push("/checkout")
  }

  if (showSplash) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="w-32 h-32 mx-auto mb-6 bg-white rounded-full flex items-center justify-center shadow-2xl">
            <span className="text-5xl">🍰</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2 font-serif">Dulce Élite</h1>
          <p className="text-primary-foreground/80 text-lg">Pastelería Artesanal Premium</p>
          <p className="text-primary-foreground/60 text-sm mt-1">Lima, Perú</p>
          <div className="mt-8">
            <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-gradient-to-r from-primary to-secondary shadow-lg sticky top-0 z-50">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md">
                <span className="text-2xl">🍰</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white font-serif">Dulce Élite</h1>
                <button
                  onClick={() => setShowStoreSelector(!showStoreSelector)}
                  className="flex items-center gap-1 text-sm text-primary-foreground/80 hover:text-white transition-colors"
                >
                  <MapPin className="w-3 h-3" />
                  <span>{selectedStore.name}, Lima</span>
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentView("cart")}
                className="relative text-white hover:bg-white/20"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartItemsCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 w-5 h-5 rounded-full p-0 flex items-center justify-center bg-destructive">
                    {cartItemsCount}
                  </Badge>
                )}
              </Button>
              {user ? (
                <Link href="/profile">
                  <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                    <User className="w-5 h-5" />
                  </Button>
                </Link>
              ) : (
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                    <LogIn className="w-5 h-5" />
                  </Button>
                </Link>
              )}
              {user?.role === "admin" && (
                <Link href="/admin">
                  <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                    <Settings className="w-5 h-5" />
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {showStoreSelector && (
            <div className="mt-4 bg-white rounded-lg shadow-lg p-4">
              <h3 className="font-semibold text-foreground mb-3">Selecciona tu tienda</h3>
              {stores.map((store) => (
                <button
                  key={store.id}
                  onClick={() => {
                    setSelectedStore(store)
                    setShowStoreSelector(false)
                  }}
                  className={`w-full text-left p-3 rounded-lg mb-2 transition-colors ${
                    selectedStore.id === store.id
                      ? "bg-accent text-accent-foreground border-2 border-accent"
                      : "hover:bg-muted"
                  }`}
                >
                  <div className="font-medium text-foreground">{store.name}</div>
                  <div className="text-sm text-muted-foreground">{store.address}</div>
                  <div className="text-sm text-muted-foreground">{store.phone}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-20">
        {currentView === "home" && (
          <div className="p-4 space-y-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Buscar tortas, cupcakes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="whitespace-nowrap"
                >
                  {category}
                </Button>
              ))}
            </div>

            <Card className="bg-gradient-to-r from-primary to-secondary text-primary-foreground border-0 overflow-hidden">
              <CardContent className="p-0 relative">
                <div className="relative h-48">
                  <Image
                    src={carouselImages[currentSlide].image || "/placeholder.svg"}
                    alt={carouselImages[currentSlide].title}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40" />
                  <div className="absolute inset-0 flex flex-col justify-center items-center text-center p-6">
                    <h2 className="text-2xl font-bold mb-2 text-white">{carouselImages[currentSlide].title}</h2>
                    <p className="text-white/90 text-sm mb-4">{carouselImages[currentSlide].subtitle}</p>
                    <div className="flex items-center gap-2 text-white/80 text-sm mb-4">
                      <Clock className="w-4 h-4" />
                      <span>Lunes - Domingo: 9:00 AM - 10:00 PM</span>
                    </div>
                  </div>
                </div>

                {/* Carousel indicators */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                  {carouselImages.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentSlide(index)}
                      className={`w-2 h-2 rounded-full transition-all ${
                        index === currentSlide ? "bg-white" : "bg-white/50"
                      }`}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Products Grid */}
            <div className="grid grid-cols-2 gap-4">
              {filteredProducts.map((product) => (
                <Card key={product.id} className="hover:shadow-lg transition-all duration-200 hover:scale-105">
                  <CardContent className="p-3">
                    <div className="relative mb-3">
                      <Image
                        src={product.image || "/placeholder.svg"}
                        alt={product.name}
                        width={200}
                        height={200}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleFavorite(product.id)}
                        className="absolute top-2 right-2 w-8 h-8 p-0 bg-white/90 hover:bg-white shadow-md"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            favorites.includes(product.id) ? "fill-red-500 text-red-500" : "text-gray-400"
                          }`}
                        />
                      </Button>
                    </div>
                    <h3 className="font-semibold text-sm text-foreground mb-1 line-clamp-2">{product.name}</h3>
                    <div className="flex items-center gap-1 mb-2">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs text-muted-foreground">4.8</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-accent">S/ {product.price}</span>
                      <Button size="sm" onClick={() => handleAddToCart(product)} className="w-8 h-8 p-0 shadow-md">
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {currentView === "cart" && (
          <div className="p-4">
            <h2 className="text-xl font-bold text-foreground mb-4">Mi Carrito</h2>
            {cart.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">Tu carrito está vacío</p>
                <Button onClick={() => setCurrentView("home")}>Explorar Productos</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <Card key={item.id}>
                    <CardContent className="p-4">
                      <div className="flex gap-3">
                        <Image
                          src={item.image || "/placeholder.svg"}
                          alt={item.name}
                          width={80}
                          height={80}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground mb-1">{item.name}</h3>
                          <p className="text-accent font-bold mb-2">S/ {item.price}</p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="w-8 h-8 p-0"
                              >
                                <Minus className="w-3 h-3" />
                              </Button>
                              <span className="w-8 text-center font-medium">{item.quantity}</span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="w-8 h-8 p-0"
                              >
                                <Plus className="w-3 h-3" />
                              </Button>
                            </div>
                            <span className="font-bold text-foreground">S/ {item.price * item.quantity}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                <Card className="bg-muted">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Subtotal:</span>
                        <span>S/ {cartTotal}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Delivery:</span>
                        <span className={cartTotal >= 100 ? "text-green-600" : ""}>
                          {cartTotal >= 100 ? "Gratis" : "S/ 12"}
                        </span>
                      </div>
                      <hr className="border-border" />
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">Total:</span>
                        <span className="text-xl font-bold text-accent">
                          S/ {cartTotal >= 100 ? cartTotal : cartTotal + 12}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground mb-3">
                        Entrega a: {selectedStore.name} - {selectedStore.address}
                      </div>
                      <Button className="w-full font-semibold py-3" onClick={processOrder}>
                        {user ? "Confirmar Pedido" : "Iniciar Sesión para Continuar"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
