"use client"

import { useEffect, useState } from "react"

interface Incident {
  _id: string
  title: string
  severity: string
  status: string
  responseNotes?: string
}

export default function TeamIncidents() {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)

  const loadIncidents = async () => {
    const res = await fetch("/api/analyst/team-incidents")
    const data = await res.json()
    setIncidents(data)
    setLoading(false)
  }

  useEffect(() => {
    loadIncidents()
  }, [])

  const updateNotes = async (incidentId: string, notes: string) => {
    await fetch("/api/admin/update-incident", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        incidentId,
        responseNotes: notes,
      }),
    })

    loadIncidents()
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">
        Team Incidents
      </h1>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">Title</th>
              <th className="p-4">Severity</th>
              <th className="p-4">Status</th>
              <th className="p-4">Analysis Notes</th>
            </tr>
          </thead>

          <tbody>
            {incidents.map((inc) => (
              <tr key={inc._id} className="border-t">
                <td className="p-4">{inc.title}</td>

                <td className="p-4 capitalize">
                  {inc.severity}
                </td>

                <td className="p-4 capitalize">
                  {inc.status}
                </td>

                <td className="p-4 space-y-2">
                  <textarea
                    id={`notes-${inc._id}`}
                    defaultValue={inc.responseNotes || ""}
                    placeholder="Write analysis..."
                    className="border p-2 rounded w-full text-xs"
                  />

                  <button
                    onClick={() => {
                      const notes = (
                        document.getElementById(
                          `notes-${inc._id}`
                        ) as HTMLTextAreaElement
                      ).value

                      updateNotes(inc._id, notes)
                    }}
                    className="bg-blue-600 text-white px-3 py-2 rounded text-xs"
                  >
                    Save Notes
                  </button>
                </td>
              </tr>
            ))}

            {incidents.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="p-8 text-center text-gray-500"
                >
                  No team incidents.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}