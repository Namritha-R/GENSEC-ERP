import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"
import Team from "@/models/Team"

export async function GET() {
  await connectDB()

  const tenant = await getCurrentTenant()
  if (!tenant || tenant.role !== "manager") {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 403 }
    )
  }

  const incidents = await Incident.find({
    companyId: tenant.companyId,
  })
    .populate("teamId")
    .sort({ createdAt: -1 })
    .lean()

  const teams = await Team.find({
    companyId: tenant.companyId,
  }).lean()

  return NextResponse.json({
    incidents,
    teams,
  })
}