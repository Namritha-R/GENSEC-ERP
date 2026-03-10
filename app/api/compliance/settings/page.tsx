import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import ComplianceRule from "@/models/ComplianceRule"
import ComplianceViolation from "@/models/ComplianceViolation"
import Incident from "@/models/Incident"
import { clerkClient } from "@clerk/nextjs/server"

export default async function ComplianceSettingsPage() {
  await connectDB()

  const tenant = await getCurrentTenant()
  if (!tenant) return null

  // 🔹 Get user name from Clerk
  const clerk = await clerkClient()
  const user = await clerk.users.getUser(tenant.userId)

  const name =
    `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ||
    "Compliance Officer"

  // 🔹 Metrics
  const totalRules = await ComplianceRule.countDocuments({
    companyId: tenant.companyId,
  })

  const activeRules = await ComplianceRule.countDocuments({
    companyId: tenant.companyId,
    isActive: true,
  })

  const violations = await ComplianceViolation.countDocuments({
    companyId: tenant.companyId,
  })

  const incidents = await Incident.countDocuments({
    companyId: tenant.companyId,
  })

  const breached = await Incident.countDocuments({
    companyId: tenant.companyId,
    slaBreached: true,
  })

  const complianceScore =
    incidents === 0
      ? 100
      : Math.round(((incidents - breached) / incidents) * 100)

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold">
        Compliance Settings
      </h2>

      <div className="bg-white p-6 rounded-xl border shadow-sm space-y-6">

        {/* User Info */}
        <div>
          <span className="text-sm text-gray-500">Name</span>
          <div className="font-medium">{name}</div>
        </div>

        <div>
          <span className="text-sm text-gray-500">Email</span>
          <div className="font-medium">{tenant.email}</div>
        </div>

        {/* Compliance Metrics */}
        <div className="grid grid-cols-2 gap-6 mt-4">

          <div>
            <span className="text-sm text-gray-500">
              Total Rules
            </span>
            <div className="text-xl font-semibold">
              {totalRules}
            </div>
          </div>

          <div>
            <span className="text-sm text-gray-500">
              Active Rules
            </span>
            <div className="text-xl font-semibold">
              {activeRules}
            </div>
          </div>

          <div>
            <span className="text-sm text-gray-500">
              Violations
            </span>
            <div className="text-xl font-semibold text-red-600">
              {violations}
            </div>
          </div>

          <div>
            <span className="text-sm text-gray-500">
              Compliance Score
            </span>
            <div
              className={`text-xl font-semibold ${
                complianceScore < 70
                  ? "text-red-500"
                  : "text-green-600"
              }`}
            >
              {complianceScore}%
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}