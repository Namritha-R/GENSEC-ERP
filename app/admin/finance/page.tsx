import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import DepartmentBudget from "@/models/DepartmentBudget"
import Incident from "@/models/Incident"
import Link from "next/link"

export default async function FinancePage() {
  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const budgets = await DepartmentBudget.find({
    companyId: tenant.companyId,
  })

  const totalSpentIncidents = await Incident.aggregate([
    { $match: { companyId: tenant.companyId } },
    { $group: { _id: null, total: { $sum: "$costImpact" } } },
  ])

  const totalSpent =
    totalSpentIncidents.length > 0
      ? totalSpentIncidents[0].total
      : 0

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">
          Finance Management
        </h2>

        <Link
          href="/admin/finance/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition"
        >
          + Configure Budget
        </Link>
      </div>

      {/* Summary Card */}
      <div className="bg-white rounded-xl border p-6 shadow-sm">
        <h3 className="text-lg font-semibold mb-2">
          Company Spending Overview
        </h3>
        <p className="text-gray-600">
          Total Incident Cost: ₹{totalSpent}
        </p>
      </div>

      {/* Budget Table */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">Department</th>
              <th className="p-4">Period</th>
              <th className="p-4">Allocated</th>
              <th className="p-4">Spent</th>
              <th className="p-4">Remaining</th>
            </tr>
          </thead>
          <tbody>
            {budgets.map((budget: any) => {
              const remaining =
                budget.allocated - budget.spent

              return (
                <tr
                  key={budget._id}
                  className="border-t"
                >
                  <td className="p-4">
                    {budget.department}
                  </td>
                  <td className="p-4 capitalize">
                    {budget.period}
                  </td>
                  <td className="p-4">
                    ₹{budget.allocated}
                  </td>
                  <td className="p-4">
                    ₹{budget.spent}
                  </td>
                  <td
                    className={`p-4 font-medium ${
                      remaining < 0
                        ? "text-red-500"
                        : "text-green-600"
                    }`}
                  >
                    ₹{remaining}
                  </td>
                </tr>
              )
            })}

            {budgets.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="p-8 text-center text-gray-500"
                >
                  No budgets configured yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}