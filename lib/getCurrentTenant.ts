import { auth, clerkClient } from "@clerk/nextjs/server"
import { connectDB } from "@/lib/db"
import Employee from "@/models/Employee"
export async function getCurrentTenant() {
  const { userId } = await auth()
  if (!userId) return null
  const client = await clerkClient()
  const user = await client.users.getUser(userId)
  let role = user.publicMetadata.role as string | undefined
  let companyId = user.publicMetadata.companyId as string | undefined
  // 🔥 AUTO-REPAIR if metadata missing
  if (!companyId) {
    await connectDB()
    const employee = await Employee.findOne({
      email: user.emailAddresses[0].emailAddress
  .toLowerCase()
  .trim(),
    })
    if (employee) {
      role = employee.role
      companyId = employee.companyId.toString()
      // 🔄 Update Clerk metadata permanently
      await client.users.updateUser(userId, {
        publicMetadata: {
          role,
          companyId,
          teamId: employee.teamId?.toString() || null,
        },
      })
    }
  }
  if (!companyId) return null
  return {
    userId,
    role,
    companyId,
    email: user.emailAddresses[0].emailAddress
  .toLowerCase()
  .trim(),
  }
}