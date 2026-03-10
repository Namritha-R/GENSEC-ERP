import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Employee from "@/models/Employee"
import Incident from "@/models/Incident"

export async function GET() {
  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant || tenant.role !== "analyst") {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 403 }
    )
  }

  const employee = await Employee.findOne({
    companyId: tenant.companyId,
    email: tenant.email,
  })

  const incidents = await Incident.find({
    companyId: tenant.companyId,
    teamId: employee?.teamId,
  }).lean()

  return NextResponse.json(incidents)
}