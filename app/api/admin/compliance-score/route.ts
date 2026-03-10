import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"

export async function GET() {
  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant) return NextResponse.json({ error: "Unauthorized" })

  const total = await Incident.countDocuments({
    companyId: tenant.companyId,
  })

  const withinSla = await Incident.countDocuments({
    companyId: tenant.companyId,
    slaBreached: false,
  })

  const score = total === 0 ? 100 : Math.round((withinSla / total) * 100)

  return NextResponse.json({ complianceScore: score })
}