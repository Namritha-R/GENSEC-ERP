import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import ComplianceRule from "@/models/ComplianceRule"
import AuditLog from "@/models/AuditLog"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import ComplianceViolation from "@/models/ComplianceViolation"
export async function POST(req: Request) {
  await connectDB()

  const form = await req.formData()
  const id = form.get("ruleId") as string

  const tenant = await getCurrentTenant()
const role = tenant?.role?.toLowerCase()

if (!tenant || !role || !["admin", "compliance"].includes(role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  if (!id) {
    return NextResponse.json({ error: "Rule ID required" }, { status: 400 })
  }

  const rule = await ComplianceRule.findOne({
    _id: id,
    companyId: tenant.companyId,
  })

  if (!rule) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const oldState = rule.isActive
  rule.isActive = !rule.isActive
  await rule.save()
  // If rule disabled → resolve existing violations
if (!rule.isActive) {

  await ComplianceViolation.updateMany(
    {
      companyId: tenant.companyId,
      ruleId: rule._id,
      resolved: false,
    },
    {
      resolved: true,
      resolvedAt: new Date(),
    }
  )

}
  await AuditLog.create({
    companyId: tenant.companyId,
    actorId: tenant.userId,
    actorEmail: tenant.email,
    action: "RULE_TOGGLED",
    entityType: "ComplianceRule",
    entityId: rule._id.toString(),
    metadata: { from: oldState, to: rule.isActive },
  })

  const redirectPath =
  tenant.role === "admin"
    ? "/admin/compliance"
    : "/compliance/rules"

return NextResponse.redirect(
  new URL(redirectPath, req.url)
)
}