"use client"

import { useRouter } from "next/navigation"
import Cookies from "js-cookie"
import { LogOut } from "lucide-react"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"

export default function SidebarLogoutButton() {
  const router = useRouter()

  const onLogout = () => {
    Cookies.remove("token")
    Cookies.remove("role")
    Cookies.remove("user_id")
    router.push("/")
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          type="button"
          variant="outline"
          className="justify-center text-red-600 hover:text-red-700"
          onClick={onLogout}
        >
          <LogOut />
          Log out
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
