import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import AccessRequest from "@/models/AccessRequest"
import Company from "@/models/Company"
import AuditLog from "@/models/AuditLog"
import { auth, currentUser } from "@clerk/nextjs/server"

export async function POST(req: Request) {
  try {
    await connectDB()

    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await currentUser()

    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Missing request ID" }, { status: 400 })
    }

    const request = await AccessRequest.findById(id)
    if (!request) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 })
    }

    // 🔎 Prevent duplicate company creation
    const existingCompany = await Company.findOne({
      name: request.companyName,
    })

    if (existingCompany) {
      return NextResponse.json(
        { error: "Company already exists" },
        { status: 400 }
      )
    }

    // 🏢 Create company
    const company = await Company.create({
      name: request.companyName,
      description: request.description,
      status: "active",
      adminEmail: request.adminEmail,
      totalBudget: 0,
      monthlyPlan: 999, // revenue simulation default
    })

    // 🧾 Update request status
    request.status = "approved"
    await request.save()

    // 📜 Audit log
    await AuditLog.create({
      actorId: userId,
      actorEmail: user?.emailAddresses[0].emailAddress,
      action: "Approved Company",
      entityType: "Company",
      entityId: company._id.toString(),
      metadata: {
        companyName: company.name,
        adminEmail: company.adminEmail,
      },
    })

    return NextResponse.redirect(
      new URL("/owner/companies", req.url)
    )
  } catch (error) {
    console.error("Approve Error:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}