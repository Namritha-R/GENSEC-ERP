import { ReactNode } from "react"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { connectDB } from "@/lib/db"
import SystemOwner from "@/models/SystemOwner"
import OwnerSidebar from "@/components/owner/owner-sidebar"
import OwnerTopbar from "@/components/owner/owner-topbar"

export default async function OwnerLayout({
  children,
}: {
  children: ReactNode
}) {
  await connectDB()

  const { userId } = await auth()

  if (!userId) {
    redirect("/sign-in")
  }

  // 🔐 Multi-owner support
  const owner = await SystemOwner.findOne({ clerkUserId: userId })

  if (!owner) {
    redirect("/")
  }

  return (
    <div className="min-h-screen flex bg-zinc-100 text-zinc-900">
      <OwnerSidebar />

      <div className="flex-1 flex flex-col">
        <OwnerTopbar />

        <main className="flex-1 px-12 py-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}