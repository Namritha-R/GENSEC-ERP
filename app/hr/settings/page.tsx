"use client"

import { useEffect, useState } from "react"

export default function HrSettingsPage() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetch("/api/hr/settings")
      .then(res => res.json())
      .then(setData)
  }, [])

  if (!data) return <div>Loading...</div>

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold">
        HR Settings
      </h2>

      <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
        <div>
          <span className="text-gray-500 text-sm">Name</span>
          <div className="font-medium">{data.name}</div>
        </div>

        <div>
          <span className="text-gray-500 text-sm">Email</span>
          <div className="font-medium">{data.email}</div>
        </div>

        <div>
          <span className="text-gray-500 text-sm">Team</span>
          <div className="font-medium">
            {data.team || "Not Assigned"}
          </div>
        </div>

        <div>
          <span className="text-gray-500 text-sm">
            Total Employees
          </span>
          <div className="font-medium">
            {data.totalEmployees}
          </div>
        </div>
      </div>
    </div>
  )
}