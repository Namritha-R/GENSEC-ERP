import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Employee from "@/models/Employee"

export default async function HRDashboard() {
  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const employeeCount = await Employee.countDocuments({
    companyId: tenant.companyId,
  })

  return (
  <div className="space-y-8">
    <div>
      <h1 className="text-2xl font-semibold">
        Company Overview
      </h1>
      <p className="text-gray-500 text-sm">
        HR operational snapshot
      </p>
    </div>

    <div className="grid grid-cols-4 gap-6">
      <div className="bg-white p-6 rounded-xl border shadow-sm">
        <div className="text-sm text-gray-500">
          Total Employees
        </div>
        <div className="text-2xl font-semibold mt-2">
          {employeeCount}
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border shadow-sm">
        <div className="text-sm text-gray-500">
          HR Managed
        </div>
        <div className="text-2xl font-semibold mt-2">
          {employeeCount}
        </div>
      </div>
    </div>
  </div>
)
}