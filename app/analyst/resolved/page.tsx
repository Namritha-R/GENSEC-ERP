"use client"

import { useEffect, useState } from "react"

export default function ResolvedIncidents() {
  const [incidents, setIncidents] = useState<any[]>([])

  useEffect(() => {
    fetch("/api/analyst/my-incidents")
      .then(res => res.json())
      .then(data =>
        setIncidents(
          data.filter((i: any) => i.status === "resolved")
        )
      )
  }, [])

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">
        Resolved Incidents
      </h1>

      {incidents.map((inc) => (
        <div
          key={inc._id}
          className="bg-white border rounded-lg p-4"
        >
          <div className="font-semibold">
            {inc.title}
          </div>

          <div className="text-sm text-gray-500">
            Severity: {inc.severity}
          </div>

          <div className="text-sm text-green-600">
            Resolved
          </div>
        </div>
      ))}
    </div>
  )
}