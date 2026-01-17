"use client"

import { useEffect, useMemo, useState } from "react"
import axios from "axios"
import Cookies from "js-cookie"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import CartPanel from "./CartPanel"
import { Loader2 } from "lucide-react"

type CartItem = {
  productId: string
  name: string
  unitPrice: number
  quantity: number
}

type OrderDetails = {
  orderId?: string
  id?: string
  subtotal?: number
  discountAmount?: number
  total?: number
  discountCodeUsed?: string
  createdAt?: string
}

type CheckoutResponse = {
  order?: OrderDetails
}

const API_BASE = "http://localhost:9000"

// Static catalog for the demo storefront.
const PRODUCTS = [
  { productId: "p1", name: "Widget", unitPrice: 100 },
  { productId: "p2", name: "Gizmo", unitPrice: 180 },
  { productId: "p3", name: "Doohickey", unitPrice: 75 },
  { productId: "p4", name: "Bolt Pack", unitPrice: 45 },
  { productId: "p5", name: "Connector Kit", unitPrice: 130 },
]

const MIN_SPINNER_MS = 300

function getErrorMessage(error: any) {
  return (
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    error?.message ||
    "Request failed."
  )
}

type ShopDashboardProps = {
  activeSection?: "products" | "cart"
  onBackToProducts?: () => void
  backLoading?: boolean
}

export default function ShopDashboard({
  activeSection = "products",
  onBackToProducts,
  backLoading,
}: ShopDashboardProps) {
  const { toast } = useToast()
  const [selectedUserId] = useState(() => Cookies.get("user_id") || "user1")
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [discountCode, setDiscountCode] = useState("")
  const [lastOrder, setLastOrder] = useState<OrderDetails | null>(null)
  const [cartLoading, setCartLoading] = useState(false)
  const [addingProductId, setAddingProductId] = useState<string | null>(null)
  const [removingProductId, setRemovingProductId] = useState<string | null>(null)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [quantities, setQuantities] = useState<Record<string, number>>({})

  // Include user id header for API requests.
  const headers = useMemo(() => ({ "x-user-id": selectedUserId }), [selectedUserId])

  // Derive subtotal from cart items.
  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  }, [cartItems])

  useEffect(() => {
    setLastOrder(null)
    setCheckoutError(null)
    // Refresh cart when the selected user changes.
    void fetchCart()
  }, [selectedUserId])

  // Load cart state from the API.
  const fetchCart = async () => {
    setCartLoading(true)
    try {
      const res = await axios.get(`${API_BASE}/cart`, { headers })
      const data = res.data
      const items =
        (Array.isArray(data) ? data : null) ||
        (Array.isArray(data?.items) ? data.items : null) ||
        (Array.isArray(data?.cart?.items) ? data.cart.items : null) ||
        []
      setCartItems(items)
    } catch (error) {
      toast({
        title: "Cart refresh failed",
        description: getErrorMessage(error),
        variant: "destructive",
      })
    } finally {
      setCartLoading(false)
    }
  }

  // Add a product with the selected quantity.
  const handleAddToCart = async (product: (typeof PRODUCTS)[number]) => {
    const quantity = quantities[product.productId] ?? 1
    setAddingProductId(product.productId)
    const start = Date.now()
    try {
      await axios.post(
        `${API_BASE}/cart/items`,
        {
          productId: product.productId,
          name: product.name,
          unitPrice: product.unitPrice,
          quantity,
        },
        { headers }
      )
      toast({
        title: "Added to cart",
        description: `${product.name} x${quantity} added.`,
      })
      await fetchCart()
    } catch (error) {
      toast({
        title: "Add to cart failed",
        description: getErrorMessage(error),
        variant: "destructive",
      })
    } finally {
      const elapsed = Date.now() - start
      if (elapsed < MIN_SPINNER_MS) {
        await new Promise((resolve) => setTimeout(resolve, MIN_SPINNER_MS - elapsed))
      }
      setAddingProductId(null)
    }
  }

  // Submit checkout with optional discount code.
  const handleCheckout = async () => {
    setCheckoutLoading(true)
    setCheckoutError(null)
    try {
      const payload = discountCode.trim()
        ? { discountCode: discountCode.trim() }
        : {}
      const res = await axios.post<CheckoutResponse>(`${API_BASE}/checkout`, payload, {
        headers,
      })
      const order = res.data?.order
      setLastOrder(order ?? null)
      setDiscountCode("")
      toast({
        title: "Checkout complete",
        description: "Order placed successfully.",
      })
      await fetchCart()
    } catch (error) {
      const message = getErrorMessage(error)
      setCheckoutError(message)
      toast({
        title: "Checkout failed",
        description: message,
        variant: "destructive",
      })
    } finally {
      setCheckoutLoading(false)
    }
  }

  // Remove a single item from the cart.
  const handleRemoveItem = async (productId: string) => {
    setRemovingProductId(productId)
    try {
      await axios.delete(`${API_BASE}/cart/items/${productId}`, { headers })
      toast({
        title: "Item removed",
        description: "The item was removed from your cart.",
      })
      await fetchCart()
    } catch (error) {
      toast({
        title: "Remove failed",
        description: getErrorMessage(error),
        variant: "destructive",
      })
    } finally {
      setRemovingProductId(null)
    }
  }

  return (
    <div className="space-y-6">
      {activeSection === "products" ? (
        <div className="space-y-4" id="products">
          {/* Product browsing view */}
          <div>
            <h2 className="text-lg font-semibold">Products</h2>
            <p className="text-sm text-muted-foreground">
              Choose a quantity and add items to the cart.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {PRODUCTS.map((product) => (
              <Card key={product.productId} className="overflow-hidden">
                <CardHeader className="space-y-3">
                  <Skeleton className="h-36 w-full rounded-xl" />
                  <div>
                    <CardTitle className="text-base">{product.name}</CardTitle>
                    <CardDescription>{product.productId}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Unit Price</span>
                    <span className="text-lg font-semibold">${product.unitPrice}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center gap-3">
                    <div className="w-20">
                      <Select
                        value={String(quantities[product.productId] ?? 1)}
                        onValueChange={(value) =>
                          setQuantities((prev) => ({
                            ...prev,
                            [product.productId]: Number(value),
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 10 }, (_, i) => i + 1).map((qty) => (
                            <SelectItem key={qty} value={String(qty)}>
                              {qty}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      className="flex-1"
                      onClick={() => handleAddToCart(product)}
                      disabled={addingProductId === product.productId}
                    >
                      {addingProductId === product.productId ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Adding...
                        </span>
                      ) : (
                        "Add to cart"
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <CartPanel
            cartItems={cartItems}
            cartLoading={cartLoading}
            subtotal={subtotal}
            onRefresh={fetchCart}
            onRemoveItem={handleRemoveItem}
            removingProductId={removingProductId}
            discountCode={discountCode}
            onDiscountChange={setDiscountCode}
            onCheckout={handleCheckout}
            checkoutLoading={checkoutLoading}
            checkoutError={checkoutError}
            onBack={onBackToProducts}
            showBack
            backLoading={backLoading}
          />

          {/* Checkout confirmation details */}
          {lastOrder && (
            <Card>
              <CardHeader>
                <CardTitle>Order Success</CardTitle>
                <CardDescription>Latest checkout response.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {lastOrder ? (
                  <div className="grid gap-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Order ID</span>
                      <span>{lastOrder.orderId || lastOrder.id || "N/A"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>${lastOrder.subtotal ?? subtotal}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Discount</span>
                      <span>${lastOrder.discountAmount ?? 0}</span>
                    </div>
                    <div className="flex items-center justify-between font-semibold">
                      <span>Total</span>
                      <span>${lastOrder.total ?? subtotal}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Code Used</span>
                      <span>{lastOrder.discountCodeUsed || "N/A"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Created</span>
                      <span>{lastOrder.createdAt || "N/A"}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No order details returned.
                  </p>
                )}
              </CardContent>
              <CardFooter>
                <Button variant="outline" onClick={() => setLastOrder(null)}>
                  Clear Order
                </Button>
              </CardFooter>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
