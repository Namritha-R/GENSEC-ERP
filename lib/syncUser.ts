import { clerkClient } from "@clerk/nextjs/server"
import Company from "@/models/Company"
import Employee from "@/models/Employee"

export async function syncUserData(userId: string, email: string) {
  const client = await clerkClient()
  const fullUser = await client.users.getUser(userId)

  let role = fullUser.publicMetadata.role as string | undefined
  let companyId = fullUser.publicMetadata.companyId as string | undefined

  // 🔹 Admin auto-detect
  if (!role) {
    const company = await Company.findOne({
      adminEmail: email,
      status: "active",
    })

    if (company) {
      await client.users.updateUserMetadata(userId, {
        publicMetadata: {
          role: "admin",
          companyId: company._id.toString(),
        },
      })

      role = "admin"
      companyId = company._id.toString()
    }
  }

  // 🔹 Employee sync
  if (!role) {
    const employee = await Employee.findOne({ email })

    if (employee) {
      await client.users.updateUserMetadata(userId, {
        publicMetadata: {
          role: employee.role,
          companyId: employee.companyId.toString(),
          teamId: employee.teamId?.toString() || null,
        },
      })

      role = employee.role
      companyId = employee.companyId.toString()

      if (!employee.clerkUserId) {
        employee.clerkUserId = userId
        await employee.save()
      }
    }
  }

  return { role, companyId }
}