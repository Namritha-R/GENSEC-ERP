import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"

export default async function AnalystDashboard() {
  await connectDB()
  const tenant = await getCurrentTenant()

  if (!tenant) return null

  const assignedIncidents = await Incident.find({
  companyId: tenant.companyId,
  $or: [
    { createdBy: tenant.userId },
    { assignedTo: tenant.userId }
  ]
}).lean()

 const openCount = assignedIncidents.filter(
  (i: any) => i.status === "open" || i.status === "in_process"
).length

  const highSeverity = assignedIncidents.filter(
    (i: any) => i.severity === "high"
  ).length

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">
          Incident Overview
        </h1>
        <p className="text-gray-500 text-sm">
          Assigned investigation workload
        </p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <div className="text-sm text-gray-500">
            Assigned Incidents
          </div>
          <div className="text-2xl font-semibold mt-2">
            {assignedIncidents.length}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <div className="text-sm text-gray-500">
            Open
          </div>
          <div className="text-2xl font-semibold mt-2">
            {openCount}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <div className="text-sm text-gray-500">
            High Severity
          </div>
          <div className="text-2xl font-semibold mt-2 text-red-600">
            {highSeverity}
          </div>
        </div>
      </div>
    </div>
  )
}