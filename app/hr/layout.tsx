import { ReactNode } from "react"
import { redirect } from "next/navigation"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import HrSidebar from "@/components/hr/HrSidebar" // ✅ import sidebar

export default async function HRLayout({
  children,
}: {
  children: ReactNode
}) {
  await connectDB()
  const tenant = await getCurrentTenant()

  if (!tenant) redirect("/sign-in")
  if (tenant.role !== "hr") redirect("/dashboard")

  return (
    <div className="min-h-screen flex bg-gray-100">
      
      {/* ✅ Use Sidebar Component */}
      <HrSidebar />

      {/* Main Content */}
      <main className="flex-1 p-8">
        {children}
      </main>

    </div>
  )
}