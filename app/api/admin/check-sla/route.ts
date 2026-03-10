import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"
import AuditLog from "@/models/AuditLog"

export async function POST() {
  try {
    await connectDB()

    const tenant = await getCurrentTenant()
    if (!tenant || !["admin", "manager"].includes(tenant.role!)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const now = new Date()

    const incidents = await Incident.find({
      companyId: tenant.companyId,
      status: { $ne: "closed" },
      slaDeadline: { $lt: now },
      slaBreached: { $ne: true },
    })

    for (const incident of incidents) {
      incident.slaBreached = true
      await incident.save()

      // 🔥 Audit Log per breach
      await AuditLog.create({
        companyId: tenant.companyId,
        action: "SLA_BREACHED",
        entityType: "Incident",
        entityId: incident._id.toString(),
        metadata: {
          title: incident.title,
          deadline: incident.slaDeadline,
        },
      })
    }

    return NextResponse.json({
      success: true,
      breachedCount: incidents.length,
    })
  } catch (error) {
    console.error("Check SLA Error:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}