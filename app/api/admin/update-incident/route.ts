import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"
import AuditLog from "@/models/AuditLog"
import { runComplianceEngine } from "@/lib/complianceEngine"

export async function POST(req: Request) {
  await connectDB()
  const body = await req.json()

  const { incidentId, status, teamId, description, responseNotes, } = body

  const tenant = await getCurrentTenant()
  if (!tenant) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const incident = await Incident.findOne({
    _id: incidentId,
    companyId: tenant.companyId,
  })

  if (!incident) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  // 🔐 Analyst can only update incidents assigned to them
if (
  tenant.role === "analyst" &&
  incident.assignedTo?.toString() !== tenant.userId
) {
  return NextResponse.json(
    { error: "You are not assigned to this incident" },
    { status: 403 }
  )
}
  const oldStatus = incident.status
  const oldTeam = incident.teamId?.toString()

  // 🔐 ROLE CONTROL


  // Only Admin, Analyst, Responder can change status
  if (status) {
    if (!["admin", "analyst", "responder"].includes(tenant.role!)) {
      return NextResponse.json(
        { error: "Not allowed to change status" },
        { status: 403 }
      )
    }
    incident.status = status

if (status === "resolved") {
  incident.resolvedAt = new Date()
}
  }

  // Only Admin & Manager can assign team
  if (teamId) {
    if (!["admin", "manager"].includes(tenant.role!)) {
      return NextResponse.json(
        { error: "Not allowed to assign team" },
        { status: 403 }
      )
    }
    incident.teamId = teamId
  }

  // Analyst/Admin can update description
  if (description) {
    if (!["admin", "analyst"].includes(tenant.role!)) {
      return NextResponse.json(
        { error: "Not allowed to update description" },
        { status: 403 }
      )
    }
    incident.description = description
  }
  // Analyst/Admin can update analysis notes
if (responseNotes !== undefined) {
  if (!["admin", "analyst"].includes(tenant.role!)) {
    return NextResponse.json(
      { error: "Not allowed to update notes" },
      { status: 403 }
    )
  }

  incident.responseNotes = responseNotes
}
  await incident.save()
  // 🚨 AUTO COMPLIANCE DETECTION
  await runComplianceEngine(tenant.companyId.toString())

  // 🔥 Status Change Log
  if (status && status !== oldStatus) {
    await AuditLog.create({
      companyId: tenant.companyId,
      actorId: tenant.userId,
      actorEmail: tenant.email,
      action: "INCIDENT_STATUS_CHANGED",
      entityType: "Incident",
      entityId: incident._id.toString(),
      metadata: { from: oldStatus, to: status },
    })
  }

  // 🔥 Team Assignment Log
  if (teamId && teamId !== oldTeam) {
    await AuditLog.create({
      companyId: tenant.companyId,
      actorId: tenant.userId,
      actorEmail: tenant.email,
      action: "INCIDENT_ASSIGNED",
      entityType: "Incident",
      entityId: incident._id.toString(),
      metadata: { from: oldTeam, to: teamId },
    })
  }

  // 🔥 General Update Log
  await AuditLog.create({
    companyId: tenant.companyId,
    actorId: tenant.userId,
    actorEmail: tenant.email,
    action: "INCIDENT_UPDATED",
    entityType: "Incident",
    entityId: incident._id.toString(),
    metadata: body,
  })

  return NextResponse.json({ success: true })
}