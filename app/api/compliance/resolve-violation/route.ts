import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import ComplianceViolation from "@/models/ComplianceViolation"
import AuditLog from "@/models/AuditLog"

export async function POST(req: Request) {
  try {
    await connectDB()

    const form = await req.formData()
    const violationId = form.get("violationId") as string

    const tenant = await getCurrentTenant()

    if (!tenant || tenant.role !== "compliance") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      )
    }

    const violation = await ComplianceViolation.findOne({
      _id: violationId,
      companyId: tenant.companyId,
    })

    if (!violation) {
      return NextResponse.json(
        { error: "Not found" },
        { status: 404 }
      )
    }

    violation.resolved = true
    violation.resolvedAt = new Date()
    await violation.save()

    await AuditLog.create({
      companyId: tenant.companyId,
      actorId: tenant.userId,
      actorEmail: tenant.email,
      action: "COMPLIANCE_VIOLATION_RESOLVED",
      entityType: "ComplianceViolation",
      entityId: violationId,
    })

    return NextResponse.redirect(
      new URL("/compliance/violations", req.url)
    )
  } catch (error) {
    console.error("Resolve violation error:", error)

    return NextResponse.json(
      { error: "Failed to resolve violation" },
      { status: 500 }
    )
  }
}