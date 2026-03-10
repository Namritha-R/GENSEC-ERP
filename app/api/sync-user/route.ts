import { auth, currentUser, clerkClient } from "@clerk/nextjs/server"
import { connectDB } from "@/lib/db"
import Company from "@/models/Company"
import Employee from "@/models/Employee"
import { NextResponse } from "next/server"

export async function POST() {
  try {
    await connectDB()

    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      )
    }

    const user = await currentUser()
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    const email = user.emailAddresses[0].emailAddress
      .toLowerCase()
      .trim()

    const client = await clerkClient()

    // ====================================================
    // 1️⃣ CHECK IF USER IS COMPANY ADMIN
    // ====================================================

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

      return NextResponse.json({
        message: "Admin synced",
      })
    }

    // ====================================================
    // 2️⃣ CHECK IF USER IS EMPLOYEE
    // ====================================================

    const employee = await Employee.findOne({ email })

    if (employee) {
      // 🔥 Link Clerk user to Mongo employee
      if (!employee.clerkUserId) {
        employee.clerkUserId = userId
        await employee.save()
      }

      // 🔥 Sync metadata to Clerk
      await client.users.updateUserMetadata(userId, {
        publicMetadata: {
          role: employee.role,
          companyId: employee.companyId.toString(),
          teamId: employee.teamId
            ? employee.teamId.toString()
            : null,
        },
      })

      return NextResponse.json({
        message: "Employee synced",
      })
    }

    // ====================================================
    // 3️⃣ NO COMPANY MAPPING FOUND
    // ====================================================

    return NextResponse.json({
      message: "No company mapping found",
    })

  } catch (error: any) {
    console.log("SYNC ERROR ↓↓↓")
    console.dir(error, { depth: null })

    return NextResponse.json(
      { error: "Sync failed" },
      { status: 500 }
    )
  }
}