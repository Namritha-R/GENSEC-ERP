import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"
import { runComplianceEngine } from "@/lib/complianceEngine"
export async function POST(req: Request) {

  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant || tenant.role !== "responder") {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 403 }
    )
  }

  const { incidentId, status } = await req.json()

  const incident = await Incident.findById(incidentId)

  if (!incident) {
    return NextResponse.json(
      { error: "Incident not found" },
      { status: 404 }
    )
  }

  if (
    incident.status === "resolved" ||
    incident.status === "closed_without_resolution"
  ) {
    return NextResponse.json(
      { error: "Incident already closed" },
      { status: 400 }
    )
  }

  incident.status = status

  if (status === "resolved") {
    incident.resolvedAt = new Date()
  }

  if (status === "closed_without_resolution") {
    incident.closedAt = new Date()
  }
  await runComplianceEngine(tenant.companyId.toString())
  await incident.save()

  return NextResponse.json({ success: true })
}