"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"

interface Product {
  id: string
  name: string
  description: string
  price: number
  category: string
  image: string
  available: boolean
  createdAt: string
}

interface CartItem {
  id: string
  productId: string
  name: string
  price: number
  quantity: number
  image: string
}

interface Order {
  id: string
  userId: string
  items: CartItem[]
  total: number
  status: "pending" | "confirmed" | "preparing" | "ready" | "delivered" | "cancelled"
  deliveryMethod: "delivery" | "pickup"
  paymentMethod: "card" | "cash" | "yape"
  address?: {
    street: string
    district: string
    city: string
    reference?: string
  }
  notes?: string
  createdAt: string
  updatedAt: string
}

interface AppContextType {
  // Products
  products: Product[]
  addProduct: (product: Omit<Product, "id" | "createdAt">) => Promise<boolean>
  updateProduct: (id: string, product: Partial<Product>) => Promise<boolean>
  deleteProduct: (id: string) => Promise<boolean>

  // Cart
  cart: CartItem[]
  addToCart: (product: Product, quantity?: number) => void
  removeFromCart: (productId: string) => void
  updateCartQuantity: (productId: string, quantity: number) => void
  clearCart: () => void

  // Orders
  orders: Order[]
  createOrder: (orderData: Omit<Order, "id" | "createdAt" | "updatedAt">) => Promise<string>
  updateOrderStatus: (orderId: string, status: Order["status"]) => Promise<boolean>
  getUserOrders: (userId: string) => Order[]
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const { toast } = useToast()

  // Initialize data from localStorage
  useEffect(() => {
    const savedProducts = localStorage.getItem("dulce-elite-products")
    const savedCart = localStorage.getItem("dulce-elite-cart")
    const savedOrders = localStorage.getItem("dulce-elite-orders")

    if (savedProducts) {
      setProducts(JSON.parse(savedProducts))
    } else {
      // Initialize with default products
      const defaultProducts: Product[] = [
        {
          id: "1",
          name: "Torta de Chocolate Premium",
          description: "Deliciosa torta de chocolate con ganache y decoración artesanal",
          price: 65,
          category: "tortas",
          image: "/chocolate-ganache-cake.png",
          available: true,
          createdAt: new Date().toISOString(),
        },
        {
          id: "2",
          name: "Cupcakes Gourmet",
          description: "Set de 6 cupcakes con diferentes sabores y decoraciones",
          price: 28,
          category: "cupcakes",
          image: "/colorful-cupcakes.png",
          available: true,
          createdAt: new Date().toISOString(),
        },
        {
          id: "3",
          name: "Torta Red Velvet",
          description: "Clásica torta red velvet con frosting de queso crema",
          price: 58,
          category: "tortas",
          image: "/red-velvet-cake.png",
          available: true,
          createdAt: new Date().toISOString(),
        },
      ]
      setProducts(defaultProducts)
      localStorage.setItem("dulce-elite-products", JSON.stringify(defaultProducts))
    }

    if (savedCart) {
      setCart(JSON.parse(savedCart))
    }

    if (savedOrders) {
      setOrders(JSON.parse(savedOrders))
    }
  }, [])

  // Product management
  const addProduct = async (productData: Omit<Product, "id" | "createdAt">): Promise<boolean> => {
    try {
      const newProduct: Product = {
        ...productData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      }

      const updatedProducts = [...products, newProduct]
      setProducts(updatedProducts)
      localStorage.setItem("dulce-elite-products", JSON.stringify(updatedProducts))

      toast({
        title: "¡Producto agregado!",
        description: `${newProduct.name} ha sido agregado al catálogo.`,
      })

      return true
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo agregar el producto. Inténtalo de nuevo.",
        variant: "destructive",
      })
      return false
    }
  }

  const updateProduct = async (id: string, productUpdate: Partial<Product>): Promise<boolean> => {
    try {
      const updatedProducts = products.map((product) =>
        product.id === id ? { ...product, ...productUpdate } : product,
      )
      setProducts(updatedProducts)
      localStorage.setItem("dulce-elite-products", JSON.stringify(updatedProducts))

      toast({
        title: "Producto actualizado",
        description: "Los cambios han sido guardados exitosamente.",
      })

      return true
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo actualizar el producto.",
        variant: "destructive",
      })
      return false
    }
  }

  const deleteProduct = async (id: string): Promise<boolean> => {
    try {
      const updatedProducts = products.filter((product) => product.id !== id)
      setProducts(updatedProducts)
      localStorage.setItem("dulce-elite-products", JSON.stringify(updatedProducts))

      toast({
        title: "Producto eliminado",
        description: "El producto ha sido eliminado del catálogo.",
      })

      return true
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar el producto.",
        variant: "destructive",
      })
      return false
    }
  }

  // Cart management
  const addToCart = (product: Product, quantity = 1) => {
    const existingItem = cart.find((item) => item.productId === product.id)

    let updatedCart: CartItem[]
    if (existingItem) {
      updatedCart = cart.map((item) =>
        item.productId === product.id ? { ...item, quantity: item.quantity + quantity } : item,
      )
    } else {
      const newItem: CartItem = {
        id: Date.now().toString(),
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.image,
      }
      updatedCart = [...cart, newItem]
    }

    setCart(updatedCart)
    localStorage.setItem("dulce-elite-cart", JSON.stringify(updatedCart))

    toast({
      title: "Agregado al carrito",
      description: `${product.name} ha sido agregado a tu carrito.`,
    })
  }

  const removeFromCart = (productId: string) => {
    const updatedCart = cart.filter((item) => item.productId !== productId)
    setCart(updatedCart)
    localStorage.setItem("dulce-elite-cart", JSON.stringify(updatedCart))
  }

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }

    const updatedCart = cart.map((item) => (item.productId === productId ? { ...item, quantity } : item))
    setCart(updatedCart)
    localStorage.setItem("dulce-elite-cart", JSON.stringify(updatedCart))
  }

  const clearCart = () => {
    setCart([])
    localStorage.removeItem("dulce-elite-cart")
  }

  // Order management
  const createOrder = async (orderData: Omit<Order, "id" | "createdAt" | "updatedAt">): Promise<string> => {
    try {
      const newOrder: Order = {
        ...orderData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      const updatedOrders = [...orders, newOrder]
      setOrders(updatedOrders)
      localStorage.setItem("dulce-elite-orders", JSON.stringify(updatedOrders))

      // Clear cart after successful order
      clearCart()

      toast({
        title: "¡Pedido confirmado!",
        description: `Tu pedido #${newOrder.id} ha sido procesado exitosamente.`,
      })

      return newOrder.id
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo procesar el pedido. Inténtalo de nuevo.",
        variant: "destructive",
      })
      throw error
    }
  }

  const updateOrderStatus = async (orderId: string, status: Order["status"]): Promise<boolean> => {
    try {
      const updatedOrders = orders.map((order) =>
        order.id === orderId ? { ...order, status, updatedAt: new Date().toISOString() } : order,
      )
      setOrders(updatedOrders)
      localStorage.setItem("dulce-elite-orders", JSON.stringify(updatedOrders))

      toast({
        title: "Estado actualizado",
        description: `El pedido #${orderId} ha sido actualizado a: ${status}.`,
      })

      return true
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo actualizar el estado del pedido.",
        variant: "destructive",
      })
      return false
    }
  }

  const getUserOrders = (userId: string): Order[] => {
    return orders
      .filter((order) => order.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  return (
    <AppContext.Provider
      value={{
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        orders,
        createOrder,
        updateOrderStatus,
        getUserOrders,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}
