"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Loader2 } from "lucide-react"

type CartItem = {
  productId: string
  name: string
  unitPrice: number
  quantity: number
}

type CartPanelProps = {
  cartItems: CartItem[]
  cartLoading: boolean
  subtotal: number
  onRefresh: () => void
  onRemoveItem: (productId: string) => void
  removingProductId: string | null
  discountCode: string
  onDiscountChange: (value: string) => void
  onCheckout: () => void
  checkoutLoading: boolean
  checkoutError: string | null
  onBack?: () => void
  showBack?: boolean
  backLoading?: boolean
}

export default function CartPanel({
  cartItems,
  cartLoading,
  subtotal,
  onRefresh,
  onRemoveItem,
  removingProductId,
  discountCode,
  onDiscountChange,
  onCheckout,
  checkoutLoading,
  checkoutError,
  onBack,
  showBack = false,
  backLoading = false,
}: CartPanelProps) {
  return (
    <section id="cart" className="space-y-6">
      {/* Cart header actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Your Cart</h3>
          <p className="text-sm text-muted-foreground">
            Review items before checkout.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {showBack && onBack && (
            <Button variant="outline" onClick={onBack} disabled={backLoading}>
              {backLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading...
                </span>
              ) : (
                "Back to Products"
              )}
            </Button>
          )}
          <Button variant="outline" onClick={onRefresh} disabled={cartLoading}>
            {cartLoading ? "Refreshing..." : "Refresh Cart"}
          </Button>
        </div>
      </div>

      {/* Cart contents */}
      <div className="rounded-xl border bg-background p-4">
        <div>
          <p className="text-sm font-semibold">Cart</p>
          <p className="text-xs text-muted-foreground">
            Review items before checkout.
          </p>
        </div>
        <div className="mt-4">
          {cartLoading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading cart...
            </div>
          ) : cartItems.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Cart is empty. Add items to begin.
            </p>
          ) : (
            <div className="space-y-3">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Unit Price</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Line Total</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cartItems.map((item) => (
                    <TableRow key={`${item.productId}-${item.name}`}>
                      <TableCell>
                        <div className="text-sm font-medium">{item.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {item.productId}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">${item.unitPrice}</TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">
                        ${item.unitPrice * item.quantity}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => onRemoveItem(item.productId)}
                          disabled={removingProductId === item.productId}
                        >
                          {removingProductId === item.productId ? (
                            <span className="flex items-center gap-2">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Removing...
                            </span>
                          ) : (
                            "Remove"
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>Subtotal</span>
                <span>${subtotal}</span>
              </div>
            </div>
          )}
        </div>

        <Separator className="my-4" />

        {/* Checkout controls */}
        <div className="space-y-3">
          <div>
            <p className="text-sm font-semibold">Checkout</p>
            <p className="text-xs text-muted-foreground">
              Apply your discount code if you have one.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              placeholder="Discount Code (optional)"
              value={discountCode}
              onChange={(event) => onDiscountChange(event.target.value)}
              className="max-w-sm"
            />
            <Button
              className="w-full sm:w-auto"
              onClick={onCheckout}
              disabled={checkoutLoading || cartItems.length === 0}
            >
              {checkoutLoading ? "Processing..." : "Checkout"}
            </Button>
          </div>
          {checkoutError && <p className="text-sm text-red-500">{checkoutError}</p>}
          {cartItems.length === 0 && (
            <p className="text-xs text-muted-foreground">
              Add items to the cart before checking out.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
