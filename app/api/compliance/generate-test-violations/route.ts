import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"
import ComplianceRule from "@/models/ComplianceRule"
import ComplianceViolation from "@/models/ComplianceViolation"

export async function POST() {

  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant) {
    return new Response("Unauthorized", { status: 401 })
  }

  const incidents = await Incident.find({
    companyId: tenant.companyId
  }).limit(5)

  const rule = await ComplianceRule.findOne({
    companyId: tenant.companyId
  })

  if (!rule || incidents.length === 0) {
    return new Response("Need rule and incidents first")
  }

  for (const inc of incidents) {

    await ComplianceViolation.create({
      companyId: tenant.companyId,
      incidentId: inc._id,
      ruleId: rule._id,
      ruleName: rule.name,
      ruleType: rule.type,
      message: "Demo compliance violation",
      severity: "high",
      resolved: false,
      createdAt: new Date()
    })

  }

  return new Response("Test violations generated")
}