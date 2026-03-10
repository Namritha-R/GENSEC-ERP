import { ReactNode } from "react"
import { redirect } from "next/navigation"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import AdminSidebar from "@/components/admin/AdminSidebar"

export default async function AdminLayout({
  children,
}: {
  children: ReactNode
}) {
  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant) redirect("/sign-in")
  if (tenant.role !== "admin") redirect("/dashboard")

  return (
    <div className="min-h-screen flex bg-gray-100 text-gray-800">
      {/* VERTICAL SIDEBAR */}
      <AdminSidebar />

      {/* RIGHT CONTENT AREA */}
      <div className="flex-1 flex flex-col">
        <header className="h-16 bg-white border-b px-8 flex items-center shadow-sm">
          <h1 className="font-semibold text-lg">
            Admin Panel
          </h1>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}