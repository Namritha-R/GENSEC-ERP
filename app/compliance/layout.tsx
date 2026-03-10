import { ReactNode } from "react"
import { redirect } from "next/navigation"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import ComplianceSidebar from "@/components/compliance/ComplianceSidebar"

export default async function ComplianceLayout({
  children,
}: {
  children: ReactNode
}) {
  await connectDB()
  const tenant = await getCurrentTenant()

  if (!tenant) redirect("/sign-in")
  if (tenant.role !== "compliance") redirect("/dashboard")

  return (
    <div className="min-h-screen flex bg-gray-100">
      <ComplianceSidebar />
      <main className="flex-1 p-8">
        <div className="text-xl font-semibold mb-6">
          Compliance Officer
        </div>
        {children}
      </main>
    </div>
  )
}