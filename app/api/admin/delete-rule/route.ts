import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import ComplianceRule from "@/models/ComplianceRule"
import AuditLog from "@/models/AuditLog"
import { getCurrentTenant } from "@/lib/getCurrentTenant"

export async function POST(req: Request) {

  await connectDB()

  const form = await req.formData()
  const id = form.get("ruleId") as string

  const tenant = await getCurrentTenant()

  if (!tenant || !["admin","compliance"].includes(tenant.role!)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 403 }
    )
  }

  const rule = await ComplianceRule.findOneAndDelete({
    _id: id,
    companyId: tenant.companyId,
  })

  if (!rule) {
    return NextResponse.json(
      { error: "Rule not found" },
      { status: 404 }
    )
  }

  await AuditLog.create({
    companyId: tenant.companyId,
    actorId: tenant.userId,
    actorEmail: tenant.email,
    action: "RULE_DELETED",
    entityType: "ComplianceRule",
    entityId: id,
  })

  const redirectPath =
  tenant.role === "admin"
    ? "/admin/compliance"
    : "/compliance/rules"

return NextResponse.redirect(
  new URL(redirectPath, req.url)
)
}