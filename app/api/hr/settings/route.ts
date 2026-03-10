import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Employee from "@/models/Employee"
import Team from "@/models/Team"

export async function GET() {
  await connectDB()

  const tenant = await getCurrentTenant()
  if (!tenant || tenant.role !== "hr") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  const employeeCount = await Employee.countDocuments({
    companyId: tenant.companyId,
  })

  const currentHr = await Employee.findOne({
  companyId: tenant.companyId,
  email: tenant.email,
}).lean()

  let team = null

  if (currentHr?.teamId) {
    team = await Team.findById(currentHr.teamId).lean()
  }

  return NextResponse.json({
    name: currentHr?.fullName,
    email: currentHr?.email,
    team: team?.name || null,
    totalEmployees: employeeCount,
  })
}