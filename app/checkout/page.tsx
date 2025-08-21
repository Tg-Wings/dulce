"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { useApp } from "@/components/app-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, MapPin, CreditCard, Truck, Clock } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

export default function CheckoutPage() {
  const { user, addAddress } = useAuth()
  const { cart, createOrder, clearCart } = useApp()
  const router = useRouter()
  const { toast } = useToast()
  const [selectedAddress, setSelectedAddress] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("card")
  const [deliveryMethod, setDeliveryMethod] = useState("delivery")
  const [notes, setNotes] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const deliveryFee = deliveryMethod === "delivery" ? (subtotal >= 100 ? 0 : 12) : 0
  const total = subtotal + deliveryFee

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }

    if (user.addresses.length > 0) {
      setSelectedAddress(user.addresses.find((addr) => addr.isDefault)?.id || user.addresses[0].id)
    }
  }, [user, router])

  const handlePlaceOrder = async () => {
    if (!user) {
      toast({
        title: "Error",
        description: "Debes iniciar sesión para realizar un pedido.",
        variant: "destructive",
      })
      return
    }

    if (cart.length === 0) {
      toast({
        title: "Error",
        description: "Tu carrito está vacío.",
        variant: "destructive",
      })
      return
    }

    if (deliveryMethod === "delivery" && !selectedAddress) {
      toast({
        title: "Error",
        description: "Por favor selecciona una dirección de entrega.",
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)

    try {
      const selectedAddr = user.addresses.find((addr) => addr.id === selectedAddress)

      const orderId = await createOrder({
        userId: user.id,
        items: cart,
        total,
        status: "pending",
        deliveryMethod,
        paymentMethod,
        address: selectedAddr
          ? {
              street: selectedAddr.street,
              district: selectedAddr.district,
              city: selectedAddr.city,
              reference: selectedAddr.reference,
            }
          : undefined,
        notes: notes || undefined,
      })

      router.push(`/profile?tab=orders&highlight=${orderId}`)
    } catch (error) {
      // Error is handled in createOrder
    } finally {
      setIsProcessing(false)
    }
  }

  if (!user) {
    return null
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Tu carrito está vacío</h1>
          <Link href="/">
            <Button>Explorar Productos</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver al carrito
          </Link>
          <h1 className="text-3xl font-bold">Finalizar Pedido</h1>
          <p className="text-muted-foreground">Completa tu información para procesar el pedido</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Método de Entrega */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Truck className="h-5 w-5 mr-2" />
                  Método de Entrega
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={deliveryMethod} onValueChange={setDeliveryMethod}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="delivery" id="delivery" />
                    <Label htmlFor="delivery" className="flex-1">
                      <div>
                        <p className="font-medium">Entrega a domicilio</p>
                        <p className="text-sm text-muted-foreground">
                          {subtotal >= 100 ? "Gratis" : "S/ 12"} • 45-60 minutos
                        </p>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pickup" id="pickup" />
                    <Label htmlFor="pickup" className="flex-1">
                      <div>
                        <p className="font-medium">Recojo en tienda</p>
                        <p className="text-sm text-muted-foreground">Gratis • 20-30 minutos</p>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Dirección de Entrega */}
            {deliveryMethod === "delivery" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <MapPin className="h-5 w-5 mr-2" />
                    Dirección de Entrega
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {user.addresses.length > 0 ? (
                    <Select value={selectedAddress} onValueChange={setSelectedAddress}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona una dirección" />
                      </SelectTrigger>
                      <SelectContent>
                        {user.addresses.map((address) => (
                          <SelectItem key={address.id} value={address.id}>
                            <div>
                              <p className="font-medium">{address.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {address.street}, {address.district}
                              </p>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-muted-foreground mb-4">No tienes direcciones guardadas</p>
                      <Link href="/profile?tab=addresses">
                        <Button variant="outline">Agregar Dirección</Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Método de Pago */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="h-5 w-5 mr-2" />
                  Método de Pago
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="card" id="card" />
                    <Label htmlFor="card">Tarjeta de crédito/débito</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="cash" id="cash" />
                    <Label htmlFor="cash">Efectivo contra entrega</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yape" id="yape" />
                    <Label htmlFor="yape">Yape / Plin</Label>
                  </div>
                </RadioGroup>

                {paymentMethod === "card" && (
                  <div className="mt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="cardNumber">Número de tarjeta</Label>
                        <Input id="cardNumber" placeholder="1234 5678 9012 3456" />
                      </div>
                      <div>
                        <Label htmlFor="expiryDate">Fecha de vencimiento</Label>
                        <Input id="expiryDate" placeholder="MM/AA" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="cvv">CVV</Label>
                        <Input id="cvv" placeholder="123" />
                      </div>
                      <div>
                        <Label htmlFor="cardName">Nombre en la tarjeta</Label>
                        <Input id="cardName" placeholder="Juan Pérez" />
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Notas Adicionales */}
            <Card>
              <CardHeader>
                <CardTitle>Notas Adicionales</CardTitle>
                <CardDescription>Instrucciones especiales para tu pedido (opcional)</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Ej: Sin azúcar adicional, entrega por portería, etc."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </CardContent>
            </Card>
          </div>

          {/* Resumen del Pedido */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Resumen del Pedido</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">Cantidad: {item.quantity}</p>
                    </div>
                    <p className="font-medium">S/ {item.price * item.quantity}</p>
                  </div>
                ))}

                <hr className="border-border" />

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>S/ {subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Entrega:</span>
                    <span>{deliveryFee === 0 ? "Gratis" : `S/ ${deliveryFee}`}</span>
                  </div>
                  <hr className="border-border" />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span>S/ {total}</span>
                  </div>
                </div>

                <div className="flex items-center text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 mr-2" />
                  <span>Tiempo estimado: {deliveryMethod === "delivery" ? "45-60 min" : "20-30 min"}</span>
                </div>

                <Button
                  className="w-full"
                  onClick={handlePlaceOrder}
                  disabled={isProcessing || (deliveryMethod === "delivery" && !selectedAddress)}
                >
                  {isProcessing ? "Procesando..." : `Confirmar Pedido - S/ ${total}`}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
