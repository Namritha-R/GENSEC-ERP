import { ReactNode } from "react"
import { redirect } from "next/navigation"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import ResponderSidebar from "@/components/responder/ResponderSidebar"

export default async function ResponderLayout({
  children,
}: {
  children: ReactNode
}) {
  await connectDB()
  const tenant = await getCurrentTenant()

  if (!tenant) redirect("/sign-in")
  if (tenant.role !== "responder") redirect("/dashboard")

  return (
    <div className="min-h-screen flex bg-gray-100">
      <ResponderSidebar />

      <main className="flex-1 p-8">
        <div className="text-xl font-semibold mb-6">
          Incident Responder
        </div>

        {children}
      </main>
    </div>
  )
}