import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import Company from "@/models/Company"
import AuditLog from "@/models/AuditLog"
import { auth, currentUser } from "@clerk/nextjs/server"

export async function POST(req: Request) {
  await connectDB()

  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")

  const company = await Company.findById(id)
  if (!company) {
    return NextResponse.json({ error: "Company not found" }, { status: 404 })
  }

  company.status = "suspended"
  await company.save()

  const user = await currentUser()

  await AuditLog.create({
    actorId: userId,
    actorEmail: user?.emailAddresses[0].emailAddress,
    action: "Suspended Company",
    entityType: "Company",
    entityId: company._id.toString(),
    metadata: { companyName: company.name },
  })

  return NextResponse.redirect(
    new URL("/owner/companies", req.url)
  )
}