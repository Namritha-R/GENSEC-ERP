import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Employee from "@/models/Employee"
import Incident from "@/models/Incident"
import Team from "@/models/Team"

export async function GET() {
  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant || tenant.role !== "analyst") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  const analyst = await Employee.findOne({
    companyId: tenant.companyId,
    email: tenant.email,
  })
    .populate("teamId", "name")
    .lean()

  if (!analyst) {
    return NextResponse.json({ error: "Employee not found" }, { status: 404 })
  }

  return NextResponse.json({
    name: analyst.fullName || "",
    email: analyst.email || "",
    role: analyst.role || "",
    team: analyst.teamId?.name || "Unassigned",
  })
}