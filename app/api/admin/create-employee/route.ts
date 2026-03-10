import { NextResponse } from "next/server"
import { clerkClient } from "@clerk/nextjs/server"
import { connectDB } from "@/lib/db"
import Employee from "@/models/Employee"
import AuditLog from "@/models/AuditLog"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import mongoose from "mongoose"

export async function POST(req: Request) {
  try {
    await connectDB()

    const form = await req.formData()

    const name = form.get("name") as string
    const emailRaw = form.get("email") as string
    const role = form.get("role") as string
    const teamId = form.get("teamId") as string | null

    const email = emailRaw.toLowerCase().trim()

    if (!name || !email || !role) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const tenant = await getCurrentTenant()
    if (!tenant) {
      return NextResponse.redirect(new URL("/sign-in", req.url))
    }

    if (!["admin", "hr"].includes(tenant.role!)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      )
    }

    const client = await clerkClient()

    // 🔎 Check Clerk user
    const existingUsers = await client.users.getUserList({
      emailAddress: [email],
    })

    if (existingUsers.data.length > 0) {
      const user = existingUsers.data[0]

      await client.users.updateUser(user.id, {
        publicMetadata: {
          role,
          companyId: tenant.companyId.toString(),
          teamId: teamId || null,
        },
      })
    } else {
      await client.invitations.createInvitation({
        emailAddress: email,
        publicMetadata: {
          role,
          companyId: tenant.companyId.toString(),
          teamId: teamId || null,
        },
      })
    }

    // 🔥 Save in Mongo
    const existingEmployee = await Employee.findOne({
      email,
      companyId: new mongoose.Types.ObjectId(tenant.companyId),
    })

    let employee

    if (!existingEmployee) {
      employee = await Employee.create({
        fullName: name,
        email,
        role,
        teamId: teamId
          ? new mongoose.Types.ObjectId(teamId)
          : null,
        companyId: new mongoose.Types.ObjectId(
          tenant.companyId
        ),
      })
    } else {
      employee = existingEmployee
    }

    await AuditLog.create({
      companyId: tenant.companyId,
      actorId: tenant.userId,
      actorEmail: tenant.email,
      action: "EMPLOYEE_CREATED",
      entityType: "Employee",
      entityId: employee._id.toString(),
    })

    return NextResponse.redirect(
      new URL("/admin/employees", req.url)
    )
  } catch (error: any) {
  console.log("FULL CLERK ERROR ↓↓↓")
  console.dir(error, { depth: null })
  console.log("ERROR DETAILS ↓↓↓")
  console.log(error?.errors)
  console.log("STATUS:", error?.status)
  console.log("MESSAGE:", error?.message)

  return NextResponse.json(
    { error: "Employee creation failed" },
    { status: 500 }
  )
}
}