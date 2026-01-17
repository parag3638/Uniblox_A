"use client"

import { AppSidebar } from "@/components/ui/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Loader2, ShoppingCart } from "lucide-react"
import ShopDashboard from "./ShopDashboard"
import { useState } from "react"

export default function UserDashboard() {
  const [activeSection, setActiveSection] = useState<"products" | "cart">("products")
  const [switchingTo, setSwitchingTo] = useState<"products" | "cart" | null>(null)

  // Simulate a short transition when switching views.
  const handleGoToCart = () => {
    setSwitchingTo("cart")
    setTimeout(() => {
      setActiveSection("cart")
      setSwitchingTo(null)
    }, 300)
  }

  // Return to products list with the same transition.
  const handleBackToProducts = () => {
    setSwitchingTo("products")
    setTimeout(() => {
      setActiveSection("products")
      setSwitchingTo(null)
    }, 300)
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {/* Header chrome for the user workspace */}
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="#">User Workspace</BreadcrumbLink>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="ml-auto flex items-center gap-2">
            <Button
              type="button"
              className="gap-2"
              onClick={handleGoToCart}
              disabled={switchingTo === "cart"}
            >
              {switchingTo === "cart" ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <ShoppingCart className="h-6 w-6" />
                  Cart
                </>
              )}
            </Button>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4">
          {/* Product browsing or cart view */}
          <ShopDashboard
            activeSection={activeSection}
            onBackToProducts={handleBackToProducts}
            backLoading={switchingTo === "products"}
          />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
