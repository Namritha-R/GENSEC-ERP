import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Employee from "@/models/Employee"
import Team from "@/models/Team"
import Incident from "@/models/Incident"

export async function GET() {
  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant || tenant.role !== "manager") {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 403 }
    )
  }

  const manager = await Employee.findOne({
    companyId: tenant.companyId,
    email: tenant.email,
  }).lean()

  let team = null

  if (manager?.teamId) {
    team = await Team.findById(manager.teamId).lean()
  }

  const totalIncidents = await Incident.countDocuments({
    companyId: tenant.companyId,
  })

  const totalCost = await Incident.aggregate([
    { $match: { companyId: tenant.companyId } },
    { $group: { _id: null, total: { $sum: "$costImpact" } } },
  ])

  return NextResponse.json({
    name: manager?.fullName || null,
    email: manager?.email || null,
    role: manager?.role || "manager",
    team: team?.name || null,
    totalIncidents,
    totalBudgetImpact: totalCost[0]?.total || 0,
  })
}