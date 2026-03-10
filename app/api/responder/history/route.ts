import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"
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

  const employee = await Employee.findOne({
    companyId: tenant.companyId,
    email: tenant.email,
  })

  if (!employee?.teamId) {
    return NextResponse.json([])
  }

  const incidents = await Incident.find({
    companyId: tenant.companyId,
    teamId: employee.teamId,
    status: {
      $in: ["resolved", "closed_without_resolution"]
    }
  })
  .sort({ resolvedAt: -1, closedAt: -1 })
  .lean()

  return NextResponse.json(incidents)
}