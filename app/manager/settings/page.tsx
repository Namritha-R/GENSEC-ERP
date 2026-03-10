"use client"

import { useEffect, useState } from "react"

export default function ManagerSettingsPage() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetch("/api/manager/settings")
      .then(res => res.json())
      .then(setData)
  }, [])

  if (!data) {
    return <div className="p-6">Loading...</div>
  }

  return (
    <div className="space-y-8">

      <div>
        <h2 className="text-2xl font-semibold">
          Manager Settings
        </h2>
        <p className="text-sm text-gray-500">
          Profile and operational overview
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl border shadow-sm space-y-6">

        <div>
          <span className="text-sm text-gray-500">
            Full Name
          </span>
          <div className="font-medium text-lg">
            {data.name}
          </div>
        </div>

        <div>
          <span className="text-sm text-gray-500">
            Email
          </span>
          <div className="font-medium">
            {data.email}
          </div>
        </div>

        <div>
          <span className="text-sm text-gray-500">
            Role
          </span>
          <div className="font-medium capitalize">
            {data.role}
          </div>
        </div>

        <div>
          <span className="text-sm text-gray-500">
            Assigned Team
          </span>
          <div className="font-medium">
            {data.team || "Not Assigned"}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 pt-4 border-t">

          <div>
            <span className="text-sm text-gray-500">
              Total Incidents
            </span>
            <div className="text-xl font-semibold mt-1">
              {data.totalIncidents}
            </div>
          </div>

          <div>
            <span className="text-sm text-gray-500">
              Total Budget Impact
            </span>
            <div className="text-xl font-semibold mt-1">
              ₹{data.totalBudgetImpact}
            </div>
          </div>

        </div>

      </div>

    </div>
  )
}