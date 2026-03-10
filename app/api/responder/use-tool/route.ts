import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"
import Inventory from "@/models/Inventory"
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

  const { incidentId, toolId } = await req.json()

  const tool = await Inventory.findById(toolId)

  if (!tool) {
    return NextResponse.json(
      { error: "Tool not found" },
      { status: 404 }
    )
  }

  const incident = await Incident.findById(incidentId)

  if (!incident) {
    return NextResponse.json(
      { error: "Incident not found" },
      { status: 404 }
    )
  }

  incident.toolsUsed.push(toolId)

  incident.costImpact =
    (incident.costImpact || 0) + (tool.price || 0)
  await runComplianceEngine(tenant.companyId.toString())
  await incident.save()

  return NextResponse.json({ success: true })
}