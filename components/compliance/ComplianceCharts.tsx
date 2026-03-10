"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"

export default function ComplianceCharts({
  violationsByType,
  trendData,
  resolvedStats,
}: any) {
  return (
    <div className="grid grid-cols-2 gap-6">

      {/* Violations by Type */}
      <div className="bg-white p-6 rounded-xl border shadow-sm">
        <h3 className="font-semibold mb-4">
          Violations by Rule
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={violationsByType}>
            <XAxis dataKey="type" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Active vs Resolved */}
      <div className="bg-white p-6 rounded-xl border shadow-sm">
        <h3 className="font-semibold mb-4">
          Active vs Resolved
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={resolvedStats}
              dataKey="value"
              nameKey="name"
              outerRadius={80}
            >
              {resolvedStats.map((_: any, index: number) => (
                <Cell key={index} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Trend */}
      <div className="col-span-2 bg-white p-6 rounded-xl border shadow-sm">
        <h3 className="font-semibold mb-4">
          Violation Trend
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={trendData}>
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="count" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}