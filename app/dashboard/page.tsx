import { auth, currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { connectDB } from "@/lib/db"
import SystemOwner from "@/models/SystemOwner"
import { syncUserData } from "@/lib/syncUser"

export default async function DashboardRedirect() {
  await connectDB()

  const { userId } = await auth()
  if (!userId) redirect("/sign-in")

  // 🔥 OWNER BOOTSTRAP
  const existingOwner = await SystemOwner.findOne()

  if (!existingOwner) {
    redirect("/setup-owner")
  }

  if (existingOwner.clerkUserId === userId) {
    redirect("/owner/dashboard")
  }

  const user = await currentUser()
  if (!user) redirect("/sign-in")

  const email = user.emailAddresses[0].emailAddress.toLowerCase()

  // 🔥 Production-grade sync
  const { role, companyId } = await syncUserData(userId, email)

  if (!role || !companyId) {
    redirect("/request-access")
  }

  switch (role) {
    case "admin":
      redirect("/admin/dashboard")
    case "manager":
      redirect("/manager/dashboard")
    case "analyst":
      redirect("/analyst/dashboard")
    case "hr":
      redirect("/hr/dashboard")
    case "responder":
      redirect("/responder/dashboard")
    case "compliance":
      redirect("/compliance/dashboard")
    default:
      redirect("/request-access")
  }
}