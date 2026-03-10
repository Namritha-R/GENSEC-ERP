import { ReactNode } from "react"
import { redirect } from "next/navigation"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import AnalystSidebar from "@/components/analyst/AnalystSidebar"

export default async function AnalystLayout({
  children,
}: {
  children: ReactNode
}) {
  await connectDB()
  const tenant = await getCurrentTenant()

  if (!tenant) redirect("/sign-in")
  if (tenant.role !== "analyst") redirect("/dashboard")

  return (
    <div className="min-h-screen flex bg-gray-100">
      <AnalystSidebar />

      <main className="flex-1 p-8">
        <div className="text-xl font-semibold mb-6">
          Security Analyst
        </div>

        {children}
      </main>
    </div>
  )
}