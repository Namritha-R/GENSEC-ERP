// /lib/complianceEngine.ts

import Incident from "@/models/Incident"
import ComplianceRule from "@/models/ComplianceRule"
import ComplianceViolation from "@/models/ComplianceViolation"

export async function runComplianceEngine(companyId: string) {
  console.log("Running compliance engine for company:", companyId)
  const rules = await ComplianceRule.find({
    companyId,
    isActive: true,
  })

  const incidents = await Incident.find({ companyId })

  for (const rule of rules) {
    console.log("Evaluating rule:", rule.type)
    /* ================= SLA BREACH ================= */

      if (rule.type === "SLA_BREACH") {

        for (const incident of incidents) {

          if (
            incident.status !== "resolved" &&
            incident.slaDeadline &&
            new Date() > new Date(incident.slaDeadline)
          ) {

          const existing = await ComplianceViolation.findOne({
            companyId,
            incidentId: incident._id,
            ruleType: "SLA_BREACH",
            resolved: false,
          })

          if (!existing) {
            console.log("Violation created:", incident._id, rule.type)
            await ComplianceViolation.create({
              companyId,
              incidentId: incident._id,
              ruleId: rule._id,
              ruleName: rule.name,
              ruleType: rule.type,
              message: `Incident exceeded SLA`,
            })

          }
        }
      }
    }

    /* ================= BUDGET EXCEEDED ================= */

    if (rule.type === "BUDGET_EXCEEDED") {

      for (const incident of incidents) {

        if ((incident.costImpact || 0) > 10000) {

          const existing = await ComplianceViolation.findOne({
            companyId,
            incidentId: incident._id,
            ruleType: "BUDGET_EXCEEDED",
            resolved: false,
          })

          if (!existing) {
            console.log("Violation created:", incident._id, rule.type)
            await ComplianceViolation.create({
              companyId,
              incidentId: incident._id,
              ruleId: rule._id,
              ruleName: rule.name,
              ruleType: rule.type,
              message: "Incident cost exceeded threshold",
            })

          }
        }
      }
    }

    /* ================= NO RESOLUTION ================= */

    if (rule.type === "NO_RESOLUTION") {

      for (const incident of incidents) {

        if (
          incident.status === "closed_without_resolution" &&
          (!incident.resolutionNotes ||
            incident.resolutionNotes.length === 0)
        ) {

          const existing = await ComplianceViolation.findOne({
            companyId,
            incidentId: incident._id,
            ruleType: "NO_RESOLUTION",
            resolved: false,
          })

          if (!existing) {
            console.log("Violation created:", incident._id, rule.type)
            await ComplianceViolation.create({
              companyId,
              incidentId: incident._id,
              ruleId: rule._id,
              ruleName: rule.name,
              ruleType: rule.type,
              message: "Incident closed without resolution notes",
            })

          }
        }
      }
    }

  }

}