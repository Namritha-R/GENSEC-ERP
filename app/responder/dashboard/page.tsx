import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"

import Incident from "@/models/Incident"
import Employee from "@/models/Employee"
import DepartmentBudget from "@/models/DepartmentBudget"
import "@/models/Team"

export default async function ResponderDashboard() {

  await connectDB()

  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const employee = await Employee.findOne({
    companyId: tenant.companyId,
    email: tenant.email,
  }).populate("teamId")

  const teamName = employee?.teamId?.name

  const incidents = await Incident.find({
    companyId: tenant.companyId,
    teamId: employee?.teamId?._id,
  }).lean()

  const open = incidents.filter(i => i.status === "open").length
  const inProgress = incidents.filter(i => i.status === "in_progress").length
  const resolved = incidents.filter(i => i.status === "resolved").length

  const totalCost = incidents.reduce(
    (sum, inc) => sum + (inc.costImpact || 0),
    0
  )

  const budgetDoc = await DepartmentBudget.findOne({
    companyId: tenant.companyId,
    department: teamName,
  }).lean()

  const allocated = budgetDoc?.allocated || 0
  const remaining = allocated - totalCost

  return (
    <div className="space-y-8">

      <h1 className="text-2xl font-semibold">
        Responder Dashboard
      </h1>

      <div className="grid grid-cols-3 gap-6">

        <Card title="Allocated Budget" value={`₹${allocated}`} />

        <Card title="Total Cost Used" value={`₹${totalCost}`} />

        <Card title="Remaining Budget" value={`₹${remaining}`} />

        <Card title="Open Incidents" value={open} />

        <Card title="In Progress" value={inProgress} />

        <Card title="Resolved" value={resolved} />

      </div>

    </div>
  )
}

function Card({ title, value }: any) {
  return (
    <div className="bg-white p-6 rounded-xl border shadow-sm">
      <div className="text-sm text-gray-500">{title}</div>
      <div className="text-xl font-semibold mt-2">{value}</div>
    </div>
  )
}