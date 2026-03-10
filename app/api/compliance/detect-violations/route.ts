// /app/api/compliance/detect-violations/route.ts
import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import { runComplianceEngine } from "@/lib/complianceEngine"

export async function POST(req: Request) {
  await connectDB()

  const tenant = await getCurrentTenant()
  if (!tenant || tenant.role !== "compliance") {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 403 }
    )
  }

  await runComplianceEngine(tenant.companyId.toString())

  return NextResponse.json({ success: true })
}