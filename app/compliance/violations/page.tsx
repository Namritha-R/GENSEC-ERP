import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import ComplianceViolation from "@/models/ComplianceViolation"
import Incident from "@/models/Incident"
export default async function ViolationsPage() {
  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const violations = await ComplianceViolation.find({
  companyId: tenant.companyId,
})
.populate("incidentId", "title")
.sort({ resolved: 1, createdAt: -1 })

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">
        Compliance Violations
      </h1>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">Rule</th>
              <th className="p-4">Incident</th>
              <th className="p-4">Message</th>
              <th className="p-4">Status</th>
              <th className="p-4">Created</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>

          <tbody>
            {violations.map((v: any) => (
              <tr key={v._id} className="border-t">
                <td className="p-4">{v.ruleName || v.ruleType}</td>
                <td className="p-4">
  {v.incidentId?.title || "Unknown Incident"}
</td>
                <td className="p-4">{v.message}</td>
                <td className="p-4">
                  {v.resolved ? (
                    <span className="text-green-600 text-xs font-medium">
                      Resolved
                    </span>
                  ) : (
                    <span className="text-red-600 text-xs font-medium">
                      Active
                    </span>
                  )}
                </td>
                <td className="p-4 text-gray-500 text-xs">
                  {v.createdAt?new Date(v.createdAt).toLocaleString():"-"}
                </td>
                <td className="p-4">
                  {!v.resolved && (
                    <form
                      action="/api/compliance/resolve-violation"
                      method="POST"
                    >
                      <input
                        type="hidden"
                        name="violationId"
                        value={v._id.toString()}
                      />
                      <button className="text-blue-600 text-xs">
                        Mark Resolved
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}

            {violations.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="p-8 text-center text-gray-500"
                >
                  No violations detected.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}