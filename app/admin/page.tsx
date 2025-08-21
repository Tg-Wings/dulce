"use client"

import { DialogTrigger } from "@/components/ui/dialog"

import type React from "react"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth-provider"
import { useApp } from "@/components/app-provider"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  ArrowLeft,
  Package,
  TrendingUp,
  Clock,
  Plus,
  Edit,
  Trash2,
  ShoppingBag,
  Tag,
  Star,
  ShoppingCart,
  BarChart3,
  CheckCircle,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image"

const categories = ["tortas", "cheesecakes", "cupcakes", "bocaditos", "postres gourmet"]

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-orange-100 text-orange-800",
  ready: "bg-green-100 text-green-800",
  delivered: "bg-gray-100 text-gray-800",
  cancelled: "bg-red-100 text-red-800",
}

const statusLabels = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  preparing: "En Preparación",
  ready: "Listo",
  delivered: "Entregado",
  cancelled: "Cancelado",
}

export default function AdminPanel() {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    offers,
    addOffer,
    updateOffer,
    deleteOffer,
    promoCard,
    updatePromoCard,
    orders,
    updateOrderStatus,
  } = useApp()
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [isAddingProduct, setIsAddingProduct] = useState(false)
  const [editingProduct, setEditingProduct] = useState<string | null>(null)
  const [isAddingOffer, setIsAddingOffer] = useState(false)
  const [editingOffer, setEditingOffer] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("orders")
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: 0,
    category: "",
    image: "",
    available: true,
  })
  const [editProduct, setEditProduct] = useState({
    name: "",
    description: "",
    price: 0,
    category: "",
    image: "",
    available: true,
  })
  const [newOffer, setNewOffer] = useState({
    name: "",
    description: "",
    discount: 0,
    productId: "",
    validUntil: "",
    active: true,
  })
  const [editOffer, setEditOffer] = useState({
    name: "",
    description: "",
    discount: 0,
    productId: "",
    validUntil: "",
    active: true,
  })

  const [editingPromoCard, setEditingPromoCard] = useState(false)
  const [promoCardData, setPromoCardData] = useState({
    title: "",
    subtitle: "",
    description: "",
    discount: 0,
    validUntil: "",
    active: true,
  })

  useEffect(() => {
    if (!user || user.role !== "admin") {
      router.push("/")
      return
    }
    setLoading(false)
  }, [user, router])

  if (!user || user.role !== "admin") {
    return null
  }

  const getStats = () => {
    const today = new Date().toDateString()
    const todayOrders = orders.filter((order) => new Date(order.createdAt).toDateString() === today)

    return {
      totalOrders: orders.length,
      todayOrders: todayOrders.length,
      totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
      pendingOrders: orders.filter((order) => ["pending", "confirmed", "preparing"].includes(order.status)).length,
    }
  }

  const handleAddProduct = async () => {
    if (!newProduct.name || !newProduct.description || newProduct.price <= 0 || !newProduct.category) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos obligatorios.",
        variant: "destructive",
      })
      return
    }

    const success = await addProduct(newProduct)
    if (success) {
      setNewProduct({
        name: "",
        description: "",
        price: 0,
        category: "",
        image: "",
        available: true,
      })
      setIsAddingProduct(false)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // In a real app, you would upload to a service like Cloudinary or AWS S3
      // For now, we'll use a placeholder
      const imageUrl = `/placeholder.svg?height=300&width=300&query=${encodeURIComponent(newProduct.name || "product")}`
      setNewProduct({ ...newProduct, image: imageUrl })
      toast({
        title: "Imagen cargada",
        description: "La imagen se ha cargado correctamente.",
      })
    }
  }

  const handleEditProduct = (product: any) => {
    setEditProduct({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      image: product.image,
      available: product.available,
    })
    setEditingProduct(product.id)
  }

  const handleSaveEditProduct = async () => {
    if (!editProduct.name || !editProduct.description || editProduct.price <= 0 || !editProduct.category) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos obligatorios.",
        variant: "destructive",
      })
      return
    }

    const success = await updateProduct(editingProduct!, editProduct)
    if (success) {
      setEditingProduct(null)
      setEditProduct({
        name: "",
        description: "",
        price: 0,
        category: "",
        image: "",
        available: true,
      })
    }
  }

  const handleEditImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const imageUrl = `/placeholder.svg?height=300&width=300&query=${encodeURIComponent(editProduct.name || "product")}`
      setEditProduct({ ...editProduct, image: imageUrl })
      toast({
        title: "Imagen cargada",
        description: "La imagen se ha cargado correctamente.",
      })
    }
  }

  const handleAddOffer = async () => {
    if (
      !newOffer.name ||
      !newOffer.description ||
      newOffer.discount <= 0 ||
      !newOffer.productId ||
      !newOffer.validUntil
    ) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos obligatorios.",
        variant: "destructive",
      })
      return
    }

    const success = await addOffer(newOffer)
    if (success) {
      setNewOffer({
        name: "",
        description: "",
        discount: 0,
        productId: "",
        validUntil: "",
        active: true,
      })
      setIsAddingOffer(false)
    }
  }

  const handleEditOffer = (offer: any) => {
    setEditOffer({
      name: offer.name,
      description: offer.description,
      discount: offer.discount,
      productId: offer.productId,
      validUntil: offer.validUntil,
      active: offer.active,
    })
    setEditingOffer(offer.id)
  }

  const handleSaveEditOffer = async () => {
    if (
      !editOffer.name ||
      !editOffer.description ||
      editOffer.discount <= 0 ||
      !editOffer.productId ||
      !editOffer.validUntil
    ) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos obligatorios.",
        variant: "destructive",
      })
      return
    }

    const success = await updateOffer(editingOffer!, editOffer)
    if (success) {
      setEditingOffer(null)
      setEditOffer({
        name: "",
        description: "",
        discount: 0,
        productId: "",
        validUntil: "",
        active: true,
      })
    }
  }

  const handleEditPromoCard = () => {
    setPromoCardData({
      title: promoCard.title,
      subtitle: promoCard.subtitle,
      description: promoCard.description,
      discount: promoCard.discount,
      validUntil: promoCard.validUntil.split("T")[0], // Format for date input
      active: promoCard.active,
    })
    setEditingPromoCard(true)
  }

  const handleSavePromoCard = async () => {
    if (
      !promoCardData.title ||
      !promoCardData.subtitle ||
      !promoCardData.description ||
      promoCardData.discount <= 0 ||
      !promoCardData.validUntil
    ) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos obligatorios.",
        variant: "destructive",
      })
      return
    }

    const success = await updatePromoCard({
      ...promoCardData,
      validUntil: new Date(promoCardData.validUntil + "T23:59:59").toISOString(),
    })

    if (success) {
      setEditingPromoCard(false)
    }
  }

  const renderOrderCard = (order: any) => (
    <Card key={order.id}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Pedido #{order.id}</CardTitle>
            <CardDescription>
              Cliente ID: {order.userId} • {new Date(order.createdAt).toLocaleString("es-PE")}
            </CardDescription>
          </div>
          <Badge className={statusColors[order.status]}>{statusLabels[order.status]}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold mb-2">Productos:</h4>
            <ul className="space-y-1">
              {order.items.map((item, index) => (
                <li key={index} className="text-sm">
                  {item.quantity}x {item.name} - S/ {item.price}
                </li>
              ))}
            </ul>
            <p className="font-semibold mt-2">Total: S/ {order.total}</p>
          </div>

          <div>
            <h4 className="font-semibold mb-2">Información de Entrega:</h4>
            {order.address ? (
              <>
                <p className="text-sm text-muted-foreground">{order.address.street}</p>
                <p className="text-sm text-muted-foreground">
                  {order.address.district}, {order.address.city}
                </p>
                {order.address.reference && (
                  <p className="text-sm text-muted-foreground">Ref: {order.address.reference}</p>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Recojo en tienda</p>
            )}
            <p className="text-sm text-muted-foreground">
              Método: {order.deliveryMethod === "delivery" ? "Entrega a domicilio" : "Recojo en tienda"}
            </p>
            <p className="text-sm text-muted-foreground">
              Pago:{" "}
              {order.paymentMethod === "card" ? "Tarjeta" : order.paymentMethod === "cash" ? "Efectivo" : "Yape/Plin"}
            </p>
            {order.notes && <p className="text-sm text-muted-foreground">Notas: {order.notes}</p>}
          </div>
        </div>

        <div className="mt-4 flex items-center space-x-2">
          <span className="text-sm font-medium">Cambiar estado:</span>
          <Select value={order.status} onValueChange={(value: any) => updateOrderStatus(order.id, value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pendiente</SelectItem>
              <SelectItem value="confirmed">Confirmado</SelectItem>
              <SelectItem value="preparing">Preparando</SelectItem>
              <SelectItem value="ready">Listo</SelectItem>
              <SelectItem value="delivered">Entregado</SelectItem>
              <SelectItem value="cancelled">Cancelado</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Cargando panel de administración...</p>
        </div>
      </div>
    )
  }

  const stats = getStats()

  const mobileNavItems = [
    { id: "orders", label: "Pedidos", icon: Package },
    { id: "products", label: "Productos", icon: ShoppingBag },
    { id: "offers", label: "Ofertas", icon: Tag },
    { id: "promo", label: "Promoción", icon: Star },
  ]

  const totalRevenue = orders
    .filter((order) => order.status === "delivered")
    .reduce((sum, order) => sum + order.total, 0)

  const pendingOrders = orders.filter((order) => order.status === "pending").length
  const completedOrders = orders.filter((order) => order.status === "delivered").length

  const navigationItems = [
    { id: "orders", label: "Pedidos", icon: ShoppingCart },
    { id: "products", label: "Productos", icon: Package },
    { id: "stats", label: "Estadísticas", icon: BarChart3 },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-primary to-secondary shadow-lg sticky top-0 z-50">
        <div className="px-4 py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => router.push("/")} className="text-white hover:bg-white/20">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md">
                <Package className="text-xl text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white font-serif">Panel de Administrador</h1>
                <p className="text-sm text-primary-foreground/80">Gestión de Dulce Élite</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="p-4 pb-20">
        {/* Desktop Tabs */}
        <div className="hidden md:block">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="orders">Gestión de Pedidos</TabsTrigger>
              <TabsTrigger value="products">Gestión de Productos</TabsTrigger>
              <TabsTrigger value="stats">Estadísticas</TabsTrigger>
            </TabsList>

            {/* Orders Tab */}
            <TabsContent value="orders" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Gestión de Pedidos</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-yellow-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Pendientes</p>
                        <p className="text-2xl font-bold">{pendingOrders}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Completados</p>
                        <p className="text-2xl font-bold">{completedOrders}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Total Pedidos</p>
                        <p className="text-2xl font-bold">{orders.length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Ingresos</p>
                        <p className="text-2xl font-bold">S/ {totalRevenue}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Tabs defaultValue="all" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="all">Todos</TabsTrigger>
                  <TabsTrigger value="pending">Pendientes</TabsTrigger>
                  <TabsTrigger value="preparing">En Preparación</TabsTrigger>
                  <TabsTrigger value="ready">Listos</TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="space-y-4">
                  {orders.map((order) => (
                    <Card key={order.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="font-semibold">Pedido #{order.id}</h3>
                            <p className="text-sm text-muted-foreground">
                              {new Date(order.createdAt).toLocaleDateString()} -{" "}
                              {new Date(order.createdAt).toLocaleTimeString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={statusColors[order.status]}>{statusLabels[order.status]}</Badge>
                            <Select
                              value={order.status}
                              onValueChange={(value) => updateOrderStatus(order.id, value as any)}
                            >
                              <SelectTrigger className="w-40">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pendiente</SelectItem>
                                <SelectItem value="confirmed">Confirmado</SelectItem>
                                <SelectItem value="preparing">En Preparación</SelectItem>
                                <SelectItem value="ready">Listo</SelectItem>
                                <SelectItem value="delivered">Entregado</SelectItem>
                                <SelectItem value="cancelled">Cancelado</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-medium mb-2">Productos:</h4>
                            <div className="space-y-2">
                              {order.items.map((item) => (
                                <div key={item.id} className="flex justify-between text-sm">
                                  <span>
                                    {item.name} x{item.quantity}
                                  </span>
                                  <span>S/ {item.price * item.quantity}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Detalles:</h4>
                            <div className="space-y-1 text-sm">
                              <p>
                                <strong>Total:</strong> S/ {order.total}
                              </p>
                              <p>
                                <strong>Método de pago:</strong> {order.paymentMethod}
                              </p>
                              <p>
                                <strong>Entrega:</strong>{" "}
                                {order.deliveryMethod === "delivery" ? "Delivery" : "Recojo en tienda"}
                              </p>
                              {order.address && (
                                <p>
                                  <strong>Dirección:</strong> {order.address.street}, {order.address.district}
                                </p>
                              )}
                              {order.notes && (
                                <p>
                                  <strong>Notas:</strong> {order.notes}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>

                <TabsContent value="pending" className="space-y-4">
                  {orders
                    .filter((order) => order.status === "pending")
                    .map((order) => (
                      <Card key={order.id}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <h3 className="font-semibold">Pedido #{order.id}</h3>
                              <p className="text-sm text-muted-foreground">
                                {new Date(order.createdAt).toLocaleDateString()} -{" "}
                                {new Date(order.createdAt).toLocaleTimeString()}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={statusColors[order.status]}>{statusLabels[order.status]}</Badge>
                              <Select
                                value={order.status}
                                onValueChange={(value) => updateOrderStatus(order.id, value as any)}
                              >
                                <SelectTrigger className="w-40">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pendiente</SelectItem>
                                  <SelectItem value="confirmed">Confirmado</SelectItem>
                                  <SelectItem value="preparing">En Preparación</SelectItem>
                                  <SelectItem value="ready">Listo</SelectItem>
                                  <SelectItem value="delivered">Entregado</SelectItem>
                                  <SelectItem value="cancelled">Cancelado</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="font-medium mb-2">Productos:</h4>
                              <div className="space-y-2">
                                {order.items.map((item) => (
                                  <div key={item.id} className="flex justify-between text-sm">
                                    <span>
                                      {item.name} x{item.quantity}
                                    </span>
                                    <span>S/ {item.price * item.quantity}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium mb-2">Detalles:</h4>
                              <div className="space-y-1 text-sm">
                                <p>
                                  <strong>Total:</strong> S/ {order.total}
                                </p>
                                <p>
                                  <strong>Método de pago:</strong> {order.paymentMethod}
                                </p>
                                <p>
                                  <strong>Entrega:</strong>{" "}
                                  {order.deliveryMethod === "delivery" ? "Delivery" : "Recojo en tienda"}
                                </p>
                                {order.address && (
                                  <p>
                                    <strong>Dirección:</strong> {order.address.street}, {order.address.district}
                                  </p>
                                )}
                                {order.notes && (
                                  <p>
                                    <strong>Notas:</strong> {order.notes}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </TabsContent>

                <TabsContent value="preparing" className="space-y-4">
                  {orders
                    .filter((order) => order.status === "preparing")
                    .map((order) => (
                      <Card key={order.id}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <h3 className="font-semibold">Pedido #{order.id}</h3>
                              <p className="text-sm text-muted-foreground">
                                {new Date(order.createdAt).toLocaleDateString()} -{" "}
                                {new Date(order.createdAt).toLocaleTimeString()}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={statusColors[order.status]}>{statusLabels[order.status]}</Badge>
                              <Select
                                value={order.status}
                                onValueChange={(value) => updateOrderStatus(order.id, value as any)}
                              >
                                <SelectTrigger className="w-40">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pendiente</SelectItem>
                                  <SelectItem value="confirmed">Confirmado</SelectItem>
                                  <SelectItem value="preparing">En Preparación</SelectItem>
                                  <SelectItem value="ready">Listo</SelectItem>
                                  <SelectItem value="delivered">Entregado</SelectItem>
                                  <SelectItem value="cancelled">Cancelado</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="font-medium mb-2">Productos:</h4>
                              <div className="space-y-2">
                                {order.items.map((item) => (
                                  <div key={item.id} className="flex justify-between text-sm">
                                    <span>
                                      {item.name} x{item.quantity}
                                    </span>
                                    <span>S/ {item.price * item.quantity}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium mb-2">Detalles:</h4>
                              <div className="space-y-1 text-sm">
                                <p>
                                  <strong>Total:</strong> S/ {order.total}
                                </p>
                                <p>
                                  <strong>Método de pago:</strong> {order.paymentMethod}
                                </p>
                                <p>
                                  <strong>Entrega:</strong>{" "}
                                  {order.deliveryMethod === "delivery" ? "Delivery" : "Recojo en tienda"}
                                </p>
                                {order.address && (
                                  <p>
                                    <strong>Dirección:</strong> {order.address.street}, {order.address.district}
                                  </p>
                                )}
                                {order.notes && (
                                  <p>
                                    <strong>Notas:</strong> {order.notes}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </TabsContent>

                <TabsContent value="ready" className="space-y-4">
                  {orders
                    .filter((order) => order.status === "ready")
                    .map((order) => (
                      <Card key={order.id}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <h3 className="font-semibold">Pedido #{order.id}</h3>
                              <p className="text-sm text-muted-foreground">
                                {new Date(order.createdAt).toLocaleDateString()} -{" "}
                                {new Date(order.createdAt).toLocaleTimeString()}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={statusColors[order.status]}>{statusLabels[order.status]}</Badge>
                              <Select
                                value={order.status}
                                onValueChange={(value) => updateOrderStatus(order.id, value as any)}
                              >
                                <SelectTrigger className="w-40">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pendiente</SelectItem>
                                  <SelectItem value="confirmed">Confirmado</SelectItem>
                                  <SelectItem value="preparing">En Preparación</SelectItem>
                                  <SelectItem value="ready">Listo</SelectItem>
                                  <SelectItem value="delivered">Entregado</SelectItem>
                                  <SelectItem value="cancelled">Cancelado</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="font-medium mb-2">Productos:</h4>
                              <div className="space-y-2">
                                {order.items.map((item) => (
                                  <div key={item.id} className="flex justify-between text-sm">
                                    <span>
                                      {item.name} x{item.quantity}
                                    </span>
                                    <span>S/ {item.price * item.quantity}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium mb-2">Detalles:</h4>
                              <div className="space-y-1 text-sm">
                                <p>
                                  <strong>Total:</strong> S/ {order.total}
                                </p>
                                <p>
                                  <strong>Método de pago:</strong> {order.paymentMethod}
                                </p>
                                <p>
                                  <strong>Entrega:</strong>{" "}
                                  {order.deliveryMethod === "delivery" ? "Delivery" : "Recojo en tienda"}
                                </p>
                                {order.address && (
                                  <p>
                                    <strong>Dirección:</strong> {order.address.street}, {order.address.district}
                                  </p>
                                )}
                                {order.notes && (
                                  <p>
                                    <strong>Notas:</strong> {order.notes}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </TabsContent>
              </Tabs>
            </TabsContent>

            {/* Products Tab */}
            <TabsContent value="products" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Gestión de Productos</h2>
                <Dialog open={isAddingProduct} onOpenChange={setIsAddingProduct}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Agregar Producto
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Nuevo Producto</DialogTitle>
                      <DialogDescription>Agrega un nuevo producto al catálogo</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="productName">Nombre del producto *</Label>
                        <Input
                          id="productName"
                          placeholder="Torta de Chocolate"
                          value={newProduct.name}
                          onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="productDescription">Descripción *</Label>
                        <Textarea
                          id="productDescription"
                          placeholder="Descripción del producto..."
                          value={newProduct.description}
                          onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="productPrice">Precio (S/) *</Label>
                          <Input
                            id="productPrice"
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="25.00"
                            value={newProduct.price || ""}
                            onChange={(e) =>
                              setNewProduct({ ...newProduct, price: Number.parseFloat(e.target.value) || 0 })
                            }
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="productCategory">Categoría *</Label>
                          <Select
                            value={newProduct.category}
                            onValueChange={(value) => setNewProduct({ ...newProduct, category: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar categoría" />
                            </SelectTrigger>
                            <SelectContent>
                              {categories.map((category) => (
                                <SelectItem key={category} value={category}>
                                  {category.charAt(0).toUpperCase() + category.slice(1)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="productImage">URL de la imagen</Label>
                        <Input
                          id="productImage"
                          placeholder="https://ejemplo.com/imagen.jpg"
                          value={newProduct.image}
                          onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                        />
                      </div>

                      <Button onClick={handleAddProduct} className="w-full">
                        Agregar Producto
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <Dialog open={editingProduct !== null} onOpenChange={() => setEditingProduct(null)}>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Editar Producto</DialogTitle>
                    <DialogDescription>Modifica la información del producto</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="editProductName">Nombre del producto *</Label>
                      <Input
                        id="editProductName"
                        placeholder="Torta de Chocolate"
                        value={editProduct.name}
                        onChange={(e) => setEditProduct({ ...editProduct, name: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="editProductDescription">Descripción *</Label>
                      <Textarea
                        id="editProductDescription"
                        placeholder="Descripción del producto..."
                        value={editProduct.description}
                        onChange={(e) => setEditProduct({ ...editProduct, description: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="editProductPrice">Precio (S/) *</Label>
                        <Input
                          id="editProductPrice"
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="25.00"
                          value={editProduct.price || ""}
                          onChange={(e) =>
                            setEditProduct({ ...editProduct, price: Number.parseFloat(e.target.value) || 0 })
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="editProductCategory">Categoría *</Label>
                        <Select
                          value={editProduct.category}
                          onValueChange={(value) => setEditProduct({ ...editProduct, category: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar categoría" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category.charAt(0).toUpperCase() + category.slice(1)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="editProductImage">URL de la imagen</Label>
                      <Input
                        id="editProductImage"
                        placeholder="https://ejemplo.com/imagen.jpg"
                        value={editProduct.image}
                        onChange={(e) => setEditProduct({ ...editProduct, image: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Disponibilidad</Label>
                      <Select
                        value={editProduct.available ? "true" : "false"}
                        onValueChange={(value) => setEditProduct({ ...editProduct, available: value === "true" })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Disponible</SelectItem>
                          <SelectItem value="false">No disponible</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex space-x-2">
                      <Button variant="outline" onClick={() => setEditingProduct(null)} className="flex-1">
                        Cancelar
                      </Button>
                      <Button onClick={handleSaveEditProduct} className="flex-1">
                        Guardar Cambios
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((product) => (
                  <Card key={product.id}>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="relative">
                          <Image
                            src={product.image || "/placeholder.svg"}
                            alt={product.name}
                            width={200}
                            height={150}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                          <Badge
                            variant={product.available ? "default" : "secondary"}
                            className="absolute top-2 right-2"
                          >
                            {product.available ? "Disponible" : "No disponible"}
                          </Badge>
                        </div>

                        <div>
                          <h3 className="font-semibold">{product.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-lg font-bold text-accent">S/ {product.price}</p>
                            <p className="text-xs text-muted-foreground capitalize">{product.category}</p>
                          </div>
                          <div className="flex space-x-1">
                            <Button variant="ghost" size="sm" onClick={() => handleEditProduct(product)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteProduct(product.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {products.length === 0 && (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No hay productos</h3>
                    <p className="text-muted-foreground">Agrega productos para comenzar a vender.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Stats Tab */}
            <TabsContent value="stats" className="space-y-4">
              <h2 className="text-2xl font-bold">Estadísticas</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2">
                      <Package className="h-8 w-8 text-blue-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Total Productos</p>
                        <p className="text-3xl font-bold">{products.length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="h-8 w-8 text-green-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Total Pedidos</p>
                        <p className="text-3xl font-bold">{orders.length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-8 w-8 text-purple-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Ingresos Totales</p>
                        <p className="text-3xl font-bold">S/ {totalRevenue}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-8 w-8 text-green-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Pedidos Completados</p>
                        <p className="text-3xl font-bold">{completedOrders}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden">
          {activeTab === "orders" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Gestión de Pedidos</h2>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-center">
                      <Clock className="h-6 w-6 text-yellow-600 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Pendientes</p>
                      <p className="text-xl font-bold">{pendingOrders}</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-center">
                      <CheckCircle className="h-6 w-6 text-green-600 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Completados</p>
                      <p className="text-xl font-bold">{completedOrders}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                {orders.map((order) => (
                  <Card key={order.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-semibold">Pedido #{order.id}</h3>
                          <p className="text-xs text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge className={statusColors[order.status]}>{statusLabels[order.status]}</Badge>
                      </div>

                      <div className="space-y-2 mb-3">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex justify-between text-sm">
                            <span>
                              {item.name} x{item.quantity}
                            </span>
                            <span>S/ {item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="font-bold">Total: S/ {order.total}</span>
                        <Select
                          value={order.status}
                          onValueChange={(value) => updateOrderStatus(order.id, value as any)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pendiente</SelectItem>
                            <SelectItem value="confirmed">Confirmado</SelectItem>
                            <SelectItem value="preparing">En Preparación</SelectItem>
                            <SelectItem value="ready">Listo</SelectItem>
                            <SelectItem value="delivered">Entregado</SelectItem>
                            <SelectItem value="cancelled">Cancelado</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === "products" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Gestión de Productos</h2>
                <Button onClick={() => setIsAddingProduct(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo Producto
                </Button>
              </div>

              <div className="grid gap-4">
                {products.map((product) => (
                  <Card key={product.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <Image
                          src={product.image || "/placeholder.svg"}
                          alt={product.name}
                          width={60}
                          height={60}
                          className="w-15 h-15 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold">{product.name}</h3>
                            <Badge variant={product.available ? "default" : "secondary"}>
                              {product.available ? "Activo" : "Inactivo"}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{product.description}</p>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-primary">S/ {product.price}</span>
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="sm" onClick={() => handleEditProduct(product)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => deleteProduct(product.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === "stats" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Estadísticas</h2>

              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-center">
                      <Package className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Productos</p>
                      <p className="text-xl font-bold">{products.length}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="text-center">
                      <ShoppingCart className="h-6 w-6 text-green-600 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Pedidos</p>
                      <p className="text-xl font-bold">{orders.length}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="text-center">
                      <TrendingUp className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Ingresos</p>
                      <p className="text-xl font-bold">S/ {totalRevenue}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="text-center">
                      <CheckCircle className="h-6 w-6 text-green-600 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Completados</p>
                      <p className="text-xl font-bold">{completedOrders}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border px-4 py-2 shadow-lg z-40">
        <div className="flex justify-around">
          {navigationItems.map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 ${
                activeTab === item.id ? "text-accent" : "text-muted-foreground"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-xs">{item.label}</span>
            </Button>
          ))}
        </div>
      </nav>
    </div>
  )
}
