"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth-provider"
import { useApp } from "@/components/app-provider"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ArrowLeft, MapPin, Plus, Edit, Trash2, LogOut, Package } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

interface Order {
  id: string
  items: Array<{ name: string; quantity: number; price: number }>
  total: number
  status: "pending" | "confirmed" | "preparing" | "ready" | "delivered" | "cancelled"
  address?: {
    street: string
    district: string
    city: string
    reference?: string
  }
  deliveryMethod: "delivery" | "pickup"
  paymentMethod: "card" | "cash" | "yape/plin"
  notes?: string
  createdAt: string
  updatedAt: string
}

const statusLabels = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  preparing: "Preparando",
  ready: "Listo para entrega",
  delivered: "Entregado",
  cancelled: "Cancelado",
}

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-orange-100 text-orange-800",
  ready: "bg-green-100 text-green-800",
  delivered: "bg-gray-100 text-gray-800",
  cancelled: "bg-red-100 text-red-800",
}

export default function ProfilePage() {
  const { user, logout, addAddress, updateAddress, deleteAddress } = useAuth()
  const { getUserOrders } = useApp()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const [isAddingAddress, setIsAddingAddress] = useState(false)
  const [editingAddress, setEditingAddress] = useState<string | null>(null)
  const [newAddress, setNewAddress] = useState({
    name: "",
    street: "",
    district: "",
    city: "Lima",
    reference: "",
    isDefault: false,
  })

  const userOrders = user ? getUserOrders(user.id) : []
  const highlightedOrderId = searchParams.get("highlight")
  const defaultTab = searchParams.get("tab") || "profile"

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
  }, [user, router])

  if (!user) {
    return null
  }

  const handleLogout = () => {
    logout()
    toast({
      title: "Sesión cerrada",
      description: "Has cerrado sesión correctamente.",
    })
    router.push("/")
  }

  const handleAddAddress = () => {
    if (!newAddress.name || !newAddress.street || !newAddress.district) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos obligatorios.",
        variant: "destructive",
      })
      return
    }

    addAddress(newAddress)
    setNewAddress({
      name: "",
      street: "",
      district: "",
      city: "Lima",
      reference: "",
      isDefault: false,
    })
    setIsAddingAddress(false)
    toast({
      title: "Dirección agregada",
      description: "La dirección se ha guardado correctamente.",
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver al inicio
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Mi Perfil</h1>
              <p className="text-muted-foreground">Gestiona tu cuenta y pedidos</p>
            </div>
            <Button variant="destructive" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Cerrar Sesión
            </Button>
          </div>
        </div>

        <Tabs defaultValue={defaultTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile">Información Personal</TabsTrigger>
            <TabsTrigger value="addresses">Direcciones</TabsTrigger>
            <TabsTrigger value="orders">Mis Pedidos</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Información Personal</CardTitle>
                <CardDescription>Actualiza tu información de contacto</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre completo</Label>
                    <Input id="name" value={user.name} readOnly />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" value={user.email} readOnly />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Teléfono</Label>
                    <Input id="phone" value={user.phone || "No especificado"} readOnly />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Tipo de cuenta</Label>
                    <Input id="role" value={user.role === "admin" ? "Administrador" : "Cliente"} readOnly />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Miembro desde: {new Date(user.createdAt).toLocaleDateString("es-PE")}
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="addresses">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Mis Direcciones</h2>
                <Dialog open={isAddingAddress} onOpenChange={setIsAddingAddress}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Agregar Dirección
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Nueva Dirección</DialogTitle>
                      <DialogDescription>Agrega una nueva dirección de entrega</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="addressName">Nombre de la dirección *</Label>
                        <Input
                          id="addressName"
                          placeholder="Casa, Oficina, etc."
                          value={newAddress.name}
                          onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="street">Dirección completa *</Label>
                        <Input
                          id="street"
                          placeholder="Av. Ejemplo 123"
                          value={newAddress.street}
                          onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="district">Distrito *</Label>
                          <Input
                            id="district"
                            placeholder="Miraflores"
                            value={newAddress.district}
                            onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="city">Ciudad</Label>
                          <Input id="city" value={newAddress.city} readOnly />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="reference">Referencia</Label>
                        <Input
                          id="reference"
                          placeholder="Edificio azul, piso 5"
                          value={newAddress.reference}
                          onChange={(e) => setNewAddress({ ...newAddress, reference: e.target.value })}
                        />
                      </div>
                      <Button onClick={handleAddAddress} className="w-full">
                        Guardar Dirección
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {user.addresses.map((address) => (
                  <Card key={address.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold">{address.name}</h3>
                        <div className="flex space-x-2">
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => deleteAddress(address.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <div className="flex items-start space-x-2">
                          <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          <div>
                            <p>{address.street}</p>
                            <p>
                              {address.district}, {address.city}
                            </p>
                            {address.reference && <p>Ref: {address.reference}</p>}
                          </div>
                        </div>
                      </div>
                      {address.isDefault && (
                        <Badge variant="secondary" className="mt-2">
                          Dirección principal
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>

              {user.addresses.length === 0 && (
                <Card>
                  <CardContent className="p-8 text-center">
                    <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No tienes direcciones guardadas</h3>
                    <p className="text-muted-foreground mb-4">Agrega una dirección para realizar pedidos más rápido</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="orders">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold">Historial de Pedidos</h2>

              {userOrders.map((order) => (
                <Card key={order.id} className={highlightedOrderId === order.id ? "ring-2 ring-accent" : ""}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">Pedido #{order.id}</CardTitle>
                        <CardDescription>
                          {new Date(order.createdAt).toLocaleDateString("es-PE", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </CardDescription>
                      </div>
                      <Badge className={statusColors[order.status]}>{statusLabels[order.status]}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center">
                          <Package className="h-4 w-4 mr-2" />
                          Productos:
                        </h4>
                        <ul className="space-y-1">
                          {order.items.map((item, index) => (
                            <li key={index} className="flex justify-between text-sm">
                              <span>
                                {item.quantity}x {item.name}
                              </span>
                              <span>S/ {item.price * item.quantity}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="border-t pt-2 mt-2">
                          <div className="flex justify-between font-semibold">
                            <span>Total:</span>
                            <span>S/ {order.total}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-1 flex items-center">
                          <MapPin className="h-4 w-4 mr-2" />
                          {order.deliveryMethod === "delivery" ? "Dirección de entrega:" : "Método de entrega:"}
                        </h4>
                        {order.address ? (
                          <div className="text-sm text-muted-foreground">
                            <p>{order.address.street}</p>
                            <p>
                              {order.address.district}, {order.address.city}
                            </p>
                            {order.address.reference && <p>Ref: {order.address.reference}</p>}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">Recojo en tienda</p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Método de pago:</span>
                          <p className="text-muted-foreground">
                            {order.paymentMethod === "card"
                              ? "Tarjeta"
                              : order.paymentMethod === "cash"
                                ? "Efectivo"
                                : "Yape/Plin"}
                          </p>
                        </div>
                        <div>
                          <span className="font-medium">Última actualización:</span>
                          <p className="text-muted-foreground">
                            {new Date(order.updatedAt).toLocaleDateString("es-PE", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>

                      {order.notes && (
                        <div>
                          <span className="font-medium text-sm">Notas:</span>
                          <p className="text-sm text-muted-foreground">{order.notes}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}

              {userOrders.length === 0 && (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No tienes pedidos aún</h3>
                    <p className="text-muted-foreground mb-4">¡Explora nuestro catálogo y realiza tu primer pedido!</p>
                    <Link href="/">
                      <Button>Ver Productos</Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
