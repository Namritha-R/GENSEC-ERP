import { ReactNode } from "react"
import { redirect } from "next/navigation"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import ManagerSidebar from "@/components/manager/ManagerSidebar"

export default async function ManagerLayout({
  children,
}: {
  children: ReactNode
}) {
  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant) redirect("/sign-in")
  if (tenant.role !== "manager") redirect("/dashboard")

  return (
    <div className="flex min-h-screen bg-gray-50">
      <ManagerSidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}