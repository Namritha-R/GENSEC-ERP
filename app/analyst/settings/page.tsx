"use client"

import { useEffect, useState } from "react"

export default function AnalystSettingsPage() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetch("/api/analyst/settings")
      .then(res => res.json())
      .then(setData)
  }, [])

  if (!data) return <div>Loading...</div>

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold">
        Analyst Settings
      </h2>

      <div className="bg-white p-6 rounded-xl border shadow-sm space-y-6">
        <div>
          <span className="text-sm text-gray-500">
            Name
          </span>
          <div className="font-medium">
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
  <div className="font-medium">
    {data.role?.toUpperCase() }
  </div>
</div>

<div>
  <span className="text-sm text-gray-500">
    Team
  </span>
  <div className="font-medium">
    {data.team || "Unassigned"}
  </div>
</div>
        
      </div>
    </div>
  )
}