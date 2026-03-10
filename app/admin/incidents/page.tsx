import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"
import Team from "@/models/Team"
import Link from "next/link"
import mongoose from "mongoose"

export default async function IncidentsPage() {
  await connectDB()

  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const companyObjectId = new mongoose.Types.ObjectId(
    tenant.companyId
  )

  const incidents = await Incident.find({
    companyId: companyObjectId,
  })
    .populate("teamId", "name")
    .sort({ createdAt: -1 })
    .lean()

  const teams = await Team.find({
    companyId: companyObjectId,
  }).lean()

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">
          Incidents
        </h2>

        <Link
          href="/admin/incidents/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition"
        >
          + Log Incident
        </Link>
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">Title</th>
              <th className="p-4">Severity</th>
              <th className="p-4">Status</th>
              <th className="p-4">Team</th>
              <th className="p-4">Assign</th>
              <th className="p-4">SLA</th>
              <th className="p-4">Created</th>
            </tr>
          </thead>

          <tbody>
            {incidents.map((incident: any) => (
              <tr key={incident._id.toString()} className="border-t">
                <td className="p-4">{incident.title}</td>

                <td className="p-4 capitalize">
                  <SeverityBadge level={incident.severity} />
                </td>

                <td className="p-4 capitalize">
                  {incident.status}
                </td>

                <td className="p-4">
                  {incident.teamId?.name || "-"}
                </td>

                {/* 🔥 Assign Team */}
                <td className="p-4">
                  <form
                    action="/api/admin/assign-team"
                    method="POST"
                    className="flex gap-2"
                  >
                    <input
                      type="hidden"
                      name="incidentId"
                      value={incident._id.toString()}
                    />

                    <select
                      name="teamId"
                      className="border p-2 rounded text-xs"
                      defaultValue={incident.teamId?._id?.toString() || ""}
                    >
                      <option value="">Unassigned</option>
                      {teams.map((team: any) => (
                        <option
                          key={team._id.toString()}
                          value={team._id.toString()}
                        >
                          {team.name}
                        </option>
                      ))}
                    </select>

                    <button className="bg-blue-600 text-white px-3 py-2 rounded text-xs">
                      Assign
                    </button>
                  </form>
                </td>

                <td className="p-4">
                  {incident.slaBreached ? (
                    <span className="text-red-500">
                      Breached
                    </span>
                  ) : (
                    <span className="text-green-600">
                      OK
                    </span>
                  )}
                </td>

                <td className="p-4">
                  {new Date(
                    incident.createdAt
                  ).toLocaleDateString()}
                </td>
              </tr>
            ))}

            {incidents.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="p-8 text-center text-gray-500"
                >
                  No incidents logged yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function SeverityBadge({ level }: any) {
  if (level === "high")
    return <span className="text-red-500 font-medium">High</span>

  if (level === "medium")
    return <span className="text-yellow-600 font-medium">Medium</span>

  return <span className="text-green-600 font-medium">Low</span>
}