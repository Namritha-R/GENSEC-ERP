import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"

export async function GET() {
  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant || tenant.role !== "analyst") {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 403 }
    )
  }

  const incidents = await Incident.find({
  companyId: tenant.companyId,
  createdBy: tenant.userId
}).lean()

  return NextResponse.json(incidents)
}