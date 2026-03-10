"use client"

import { useEffect, useState } from "react"

interface Incident {
  _id: string
  title: string
  severity: string
  status: string
  teamId?: {
    _id: string
    name: string
  } | null
}

interface Team {
  _id: string
  name: string
}

export default function ManagerIncidents() {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch("/api/manager/incidents-data")
      const data = await res.json()
      setIncidents(data.incidents)
      setTeams(data.teams)
      setLoading(false)
    }

    fetchData()
  }, [])

  const handleAssign = async (
    incidentId: string,
    teamId: string
  ) => {
    await fetch("/api/admin/assign-team", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ incidentId, teamId }),
    })

    // Refresh data
    const res = await fetch("/api/manager/incidents-data")
    const data = await res.json()
    setIncidents(data.incidents)
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">
        Incident Management
      </h1>

      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">Title</th>
              <th className="p-4">Severity</th>
              <th className="p-4">Status</th>
              <th className="p-4">Team</th>
              <th className="p-4">Assign Team</th>
            </tr>
          </thead>

          <tbody>
            {incidents.map((incident) => (
              <tr key={incident._id} className="border-t">
                <td className="p-4">{incident.title}</td>

                <td className="p-4 capitalize">
                  {incident.severity}
                </td>

                <td className="p-4 capitalize">
                  {incident.status}
                </td>

                {/* ✅ Team Name Fix */}
                <td className="p-4">
                  {incident.teamId?.name || "Unassigned"}
                </td>

                <td className="p-4">
                  <div className="flex gap-2">
                    <select
                      id={`team-${incident._id}`}
                      className="border p-2 rounded text-sm"
                      defaultValue={
                        incident.teamId?._id || ""
                      }
                    >
                      <option value="">
                        Select Team
                      </option>

                      {teams.map((team) => (
                        <option
                          key={team._id}
                          value={team._id}
                        >
                          {team.name}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => {
                        const select =
                          document.getElementById(
                            `team-${incident._id}`
                          ) as HTMLSelectElement

                        if (!select.value) return

                        handleAssign(
                          incident._id,
                          select.value
                        )
                      }}
                      className="bg-blue-600 text-white px-3 py-2 rounded text-xs"
                    >
                      Assign
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {incidents.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="p-8 text-center text-gray-500"
                >
                  No incidents found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}