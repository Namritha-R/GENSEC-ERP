import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import ComplianceRule from "@/models/ComplianceRule"
import AuditLog from "@/models/AuditLog"
import { getCurrentTenant } from "@/lib/getCurrentTenant"

export async function POST(req: Request) {
  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant || !["admin", "compliance"].includes(tenant.role!)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  const form = await req.formData()

  const ruleName = form.get("ruleName") as string
  const description = form.get("description") as string
  const type = form.get("type") as string
  const hours = form.get("hours") as string | null
if (type === "SLA_BREACH" && !hours) {
  return NextResponse.json(
    { error: "SLA hours required for SLA breach rule" },
    { status: 400 }
  )
}
  if (!ruleName || !type) {
    return NextResponse.json(
      { error: "Rule name and type required" },
      { status: 400 }
    )
  }

  await ComplianceRule.create({
    companyId: tenant.companyId,
    name: ruleName,
    type,
    config: {
      description,
      ...(type === "SLA_BREACH" && hours
        ? { hours: Number(hours) }
        : {}),
    },
  })

  await AuditLog.create({
    companyId: tenant.companyId,
    actorId: tenant.userId,
    actorEmail: tenant.email,
    action: "RULE_CREATED",
    entityType: "ComplianceRule",
    metadata: { name: ruleName, type },
  })

  const redirectPath =
  tenant.role === "admin"
    ? "/admin/compliance"
    : "/compliance/rules"

return NextResponse.redirect(
  new URL(redirectPath, req.url)
)
}