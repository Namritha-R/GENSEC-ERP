import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"
import DepartmentBudget from "@/models/DepartmentBudget"
import ManagerCharts from "@/components/manager/ManagerCharts"

export default async function ManagerDashboard() {
  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant || tenant.role !== "manager") return null

  const incidents = await Incident.find({
    companyId: tenant.companyId,
  }).populate("teamId", "name")

  const openIncidents = incidents.filter(i => i.status === "open").length

  const highSeverity = incidents.filter(
    i => i.severity === "high" && i.status !== "closed"
  ).length

  const breached = incidents.filter(i => i.slaBreached).length

  const budgets = await DepartmentBudget.find({
    companyId: tenant.companyId,
  })

  // ✅ Incidents by Team
  const incidentsByTeam = Object.values(
    incidents.reduce((acc: any, i: any) => {
      const team = i.teamId?.name || "Unassigned"
      acc[team] = acc[team] || { team, count: 0 }
      acc[team].count++
      return acc
    }, {})
  )

  // ✅ Status Distribution
  const statusDistribution = Object.values(
    incidents.reduce((acc: any, i: any) => {
      acc[i.status] = acc[i.status] || {
        status: i.status,
        count: 0,
      }
      acc[i.status].count++
      return acc
    }, {})
  )

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">
        Manager Dashboard
      </h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-6">
        <Card title="Open Incidents" value={openIncidents} />
        <Card title="High Severity" value={highSeverity} />
        <Card title="SLA Breaches" value={breached} />
      </div>

      {/* Charts */}
      <ManagerCharts
        incidentsByTeam={incidentsByTeam}
        statusDistribution={statusDistribution}
      />

    </div>
  )
}

function Card({ title, value }: any) {
  return (
    <div className="bg-white p-6 rounded-xl border shadow-sm">
      <div className="text-sm text-gray-500">{title}</div>
      <div className="text-xl font-semibold mt-2">{value}</div>
    </div>
  )
}