import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"
import Team from "@/models/Team"
import AuditLog from "@/models/AuditLog"
import mongoose from "mongoose"

export async function POST(req: Request) {
  await connectDB()

  const tenant = await getCurrentTenant()
  const allowedRoles = ["admin", "manager"]
  const role= tenant?.role?.toLowerCase()
  if (
    !tenant ||
    !role||!allowedRoles.includes(role)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    )
  }

  const { incidentId, teamId } = await req.json()

  if (
    !mongoose.Types.ObjectId.isValid(incidentId) ||
    !mongoose.Types.ObjectId.isValid(teamId)
  ) {
    return NextResponse.json(
      { error: "Invalid ID format" },
      { status: 400 }
    )
  }

  const incident = await Incident.findOne({
    _id: incidentId,
    companyId: tenant.companyId,
  })

  if (!incident) {
    return NextResponse.json(
      { error: "Incident not found" },
      { status: 404 }
    )
  }

  const team = await Team.findOne({
    _id: teamId,
    companyId: tenant.companyId,
  })

  if (!team) {
    return NextResponse.json(
      { error: "Team not found" },
      { status: 404 }
    )
  }

  const oldTeam = incident.teamId?.toString()

  incident.teamId = new mongoose.Types.ObjectId(teamId)
  await incident.save()

  await AuditLog.create({
    companyId: tenant.companyId,
    actorId: tenant.userId,
    actorEmail: tenant.email,
    action: "INCIDENT_TEAM_ASSIGNED",
    entityType: "Incident",
    entityId: incident._id.toString(),
    metadata: {
      from: oldTeam || null,
      to: teamId,
    },
  })

  return NextResponse.json({ success: true })
}