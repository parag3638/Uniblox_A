import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import AdminDashboard from "./AdminDashboard"
import UserDashboard from "./UserDashboard"

export default function Page() {
  const cookieStore = cookies()
  const token = cookieStore.get("token")?.value
  const role = cookieStore.get("role")?.value

  // Redirect unauthenticated users back home.
  if (!token) {
    redirect("/")
  }

  // Route to the correct dashboard based on role.
  return role === "admin" ? <AdminDashboard /> : <UserDashboard />
}
