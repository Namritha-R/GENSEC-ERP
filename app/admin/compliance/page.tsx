import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import ComplianceRule from "@/models/ComplianceRule"
import Incident from "@/models/Incident"
import Link from "next/link"

export default async function CompliancePage() {
  await connectDB()

  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const rules = await ComplianceRule.find({
    companyId: tenant.companyId,
  }).lean()

  const totalIncidents = await Incident.countDocuments({
    companyId: tenant.companyId,
  })

  const breachedIncidents = await Incident.countDocuments({
    companyId: tenant.companyId,
    slaBreached: true,
  })

  const complianceScore =
    totalIncidents === 0
      ? 100
      : Math.round(
          ((totalIncidents - breachedIncidents) /
            totalIncidents) *
            100
        )

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">
          Compliance Management
        </h2>

        <Link
          href="/admin/compliance/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition"
        >
          + Add Rule
        </Link>
      </div>

      {/* Compliance Score */}
      <div className="bg-white rounded-xl border p-6 shadow-sm">
        <h3 className="text-lg font-semibold mb-2">
          Compliance Score
        </h3>
        <p
          className={`text-2xl font-bold ${
            complianceScore < 70
              ? "text-red-500"
              : "text-green-600"
          }`}
        >
          {complianceScore}%
        </p>
      </div>

      {/* Rules Table */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">Rule</th>
              <th className="p-4">Description</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((rule: any) => (
              <tr key={rule._id} className="border-t">
                <td className="p-4">{rule.name}</td>
                <td className="p-4">
                  {rule.config?.description || "-"}
                </td>
                <td className="p-4">
                  {rule.isActive ? (
                    <span className="text-green-600">
                      Active
                    </span>
                  ) : (
                    <span className="text-gray-500">
                      Inactive
                    </span>
                  )}
                </td>
                <td className="p-4 flex gap-4">
            <form action="/api/admin/toggle-rule" method="POST">
              <input type="hidden" name="ruleId" value={rule._id.toString()} />
              <button className="text-blue-600 hover:underline">
                Toggle
              </button>
            </form>

            <form action="/api/admin/delete-rule" method="POST">
              <input type="hidden" name="ruleId" value={rule._id.toString()} />
              <button className="text-red-500 hover:underline">
                Delete
              </button>
            </form>
            </td>
              </tr>
              
            ))}
            
            {rules.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="p-8 text-center text-gray-500"
                >
                  No compliance rules added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}