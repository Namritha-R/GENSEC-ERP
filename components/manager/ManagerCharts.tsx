"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
} from "recharts"

export default function ManagerCharts({
  incidentsByTeam,
  statusDistribution,
}: any) {
  return (
    <div className="grid grid-cols-2 gap-6">

      {/* Incidents by Team */}
      <div className="bg-white p-6 rounded-xl border shadow-sm">
        <h3 className="font-semibold mb-4">
          Incidents per Team
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={incidentsByTeam}>
            <XAxis dataKey="team" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Status Distribution */}
      <div className="bg-white p-6 rounded-xl border shadow-sm">
        <h3 className="font-semibold mb-4">
          Status Distribution
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={statusDistribution}
              dataKey="count"
              nameKey="status"
              outerRadius={80}
            />
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

    </div>
  )
}