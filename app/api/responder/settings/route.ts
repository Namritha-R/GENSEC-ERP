import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Employee from "@/models/Employee"

export async function GET() {

  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant || tenant.role !== "responder") {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 403 }
    )
  }

  const responder = await Employee.findOne({
    companyId: tenant.companyId,
    email: tenant.email,
  })
    .populate("teamId", "name")
    .lean()

  return NextResponse.json({
    name: responder?.fullName || "",
    email: responder?.email || "",
    role: responder?.role || "",
    team: responder?.teamId?.name || "Unassigned",
  })
}