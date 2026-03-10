import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"
import Employee from "@/models/Employee"
import Team from "@/models/Team"

export default async function AdminDashboard() {
  await connectDB()

  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const { companyId } = tenant

  const incidentCount = await Incident.countDocuments({ companyId })
  const employeeCount = await Employee.countDocuments({ companyId })
  const teamCount = await Team.countDocuments({ companyId })

  const openIncidents = await Incident.countDocuments({
    companyId,
    status: "open",
  })

  const resolvedIncidents = await Incident.countDocuments({
    companyId,
    status: "resolved",
  })

  const breached = await Incident.countDocuments({
    companyId,
    slaBreached: true,
  })

  const highOpen = await Incident.countDocuments({
    companyId,
    severity: "high",
    status: { $ne: "closed" },
  })

  const complianceScore =
    incidentCount === 0
      ? 100
      : Math.round(
          ((incidentCount - breached) / incidentCount) * 100
        )

  return (
    <div className="space-y-10">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold">
          Company Overview
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Real-time security operations snapshot
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-4 gap-6">
        <Card title="Employees" value={employeeCount} />
        <Card title="Teams" value={teamCount} />
        <Card title="Total Incidents" value={incidentCount} />
        <Card
          title="Compliance Score"
          value={`${complianceScore}%`}
          highlight
        />
      </div>

      {/* Incident Health Section */}
      <div className="grid grid-cols-3 gap-6">
        <StatusCard
          title="Open Incidents"
          value={openIncidents}
        />

        <StatusCard
          title="Resolved Incidents"
          value={resolvedIncidents}
          success
        />

        <StatusCard
          title="High Severity Open"
          value={highOpen}
          danger
        />
      </div>

      {/* Risk & SLA Section */}
      <div className="bg-white border rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">
          SLA & Risk Monitoring
        </h2>

        <div className="grid grid-cols-2 gap-6">
          <RiskCard
            title="SLA Breaches"
            value={breached}
            danger={breached > 0}
          />

          <RiskCard
            title="Operational Risk Level"
            value={
              breached > 5 || highOpen > 5
                ? "High"
                : breached > 0
                ? "Moderate"
                : "Low"
            }
            danger={breached > 0 || highOpen > 0}
          />
        </div>
      </div>
    </div>
  )
}

/* ---------- Components ---------- */

function Card({
  title,
  value,
  highlight,
}: any) {
  return (
    <div className="bg-white border rounded-xl p-6 shadow-sm">
      <div className="text-sm text-gray-500">
        {title}
      </div>
      <div
        className={`text-2xl font-semibold mt-2 ${
          highlight ? "text-blue-600" : "text-gray-800"
        }`}
      >
        {value}
      </div>
    </div>
  )
}

function StatusCard({
  title,
  value,
  success,
  danger,
}: any) {
  return (
    <div className="bg-white border rounded-xl p-6 shadow-sm">
      <div className="text-sm text-gray-500">
        {title}
      </div>
      <div
        className={`text-2xl font-semibold mt-2 ${
          danger
            ? "text-red-500"
            : success
            ? "text-green-600"
            : "text-gray-800"
        }`}
      >
        {value}
      </div>
    </div>
  )
}

function RiskCard({
  title,
  value,
  danger,
}: any) {
  return (
    <div className="bg-gray-50 border rounded-lg p-4">
      <div className="text-sm text-gray-500">
        {title}
      </div>
      <div
        className={`text-xl font-semibold mt-1 ${
          danger ? "text-red-500" : "text-green-600"
        }`}
      >
        {value}
      </div>
    </div>
  )
}