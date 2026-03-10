"use client"

import { useEffect, useState } from "react"

export default function CreateIncidentPage() {
  const [incidents, setIncidents] = useState<any[]>([])

  const loadIncidents = async () => {
    const res = await fetch("/api/analyst/my-incidents")
    const data = await res.json()

    setIncidents(data)
  }

  useEffect(() => {
    loadIncidents()
  }, [])

  const createIncident = async () => {
    const title = (document.getElementById("title") as HTMLInputElement).value
    const description = (document.getElementById("desc") as HTMLTextAreaElement).value
    const severity = (document.getElementById("sev") as HTMLSelectElement).value

    const formData = new FormData()
    formData.append("title", title)
    formData.append("description", description)
    formData.append("severity", severity)

    await fetch("/api/admin/create-incident", {
      method: "POST",
      body: formData,
    })

    loadIncidents()
  }

  return (
    <div className="space-y-8">

      <h1 className="text-2xl font-semibold">
        Create Incident
      </h1>

      {/* Create Form */}
      <div className="bg-white p-6 rounded-xl border space-y-4">

        <input
          id="title"
          placeholder="Title"
          className="border p-3 rounded w-full"
        />

        <textarea
          id="desc"
          placeholder="Description"
          className="border p-3 rounded w-full"
        />

        <select
          id="sev"
          className="border p-3 rounded w-full"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <button
          onClick={createIncident}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Create
        </button>

      </div>

      {/* Created Incidents Table */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">

        <table className="w-full text-sm">

          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">Title</th>
              <th className="p-4">Severity</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>

          <tbody>

            {incidents.map((inc) => (
              <tr key={inc._id} className="border-t">
                <td className="p-4">{inc.title}</td>
                <td className="p-4">{inc.severity}</td>
                <td className="p-4">{inc.status}</td>
              </tr>
            ))}

          </tbody>

        </table>

      </div>

    </div>
  )
}