import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import ComplianceViolation from "@/models/ComplianceViolation"
import ComplianceCharts from "@/components/compliance/ComplianceCharts"

export default async function ComplianceDashboard() {
  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant || tenant.role !== "compliance") return null

  const violations = await ComplianceViolation.find({
    companyId: tenant.companyId,
  }).select("ruleType resolved createdAt")

  // ✅ Violations by Type
  const violationsByType = Object.values(
    violations.reduce((acc: any, v: any) => {
      acc[v.ruleType] = acc[v.ruleType] || {
        type: v.ruleType,
        count: 0,
      }
      acc[v.ruleType].count++
      return acc
    }, {})
  )

  // ✅ Active vs Resolved
  const active = violations.filter(v => !v.resolved).length

  const resolvedStats = [
    { name: "Active", value: active },
    { name: "Resolved", value: violations.length - active },
  ]

  // ✅ Proper Trend Aggregation
  const trendMap: any = {}
  violations.forEach((v: any) => {
    const date = new Date(v.createdAt).toLocaleDateString()
    trendMap[date] = (trendMap[date] || 0) + 1
  })

  const trendData = Object.keys(trendMap).map(date => ({
    date,
    count: trendMap[date],
  }))

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">
        Compliance Overview
      </h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-6">
        <Card title="Total Violations" value={violations.length} />
        <Card title="Active Violations" value={active} />
      </div>

      {/* Charts */}
      <ComplianceCharts
        violationsByType={violationsByType}
        trendData={trendData}
        resolvedStats={resolvedStats}
      />
    </div>
  )
}

function Card({ title, value }: any) {
  return (
    <div className="bg-white p-6 rounded-xl border shadow-sm">
      <div className="text-sm text-gray-500">{title}</div>
      <div className="text-2xl font-semibold mt-2">{value}</div>
    </div>
  )
}