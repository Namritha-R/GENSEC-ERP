import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"
import Employee from "@/models/Employee"

export default async function ResponderHistory() {

  await connectDB()

  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const employee = await Employee.findOne({
    companyId: tenant.companyId,
    email: tenant.email,
  })

  const incidents = await Incident.find({
    companyId: tenant.companyId,
    teamId: employee?.teamId,
    status: {
      $in: ["resolved", "closed_without_solution"]
    }
  })
  .sort({ resolvedAt: -1, closedAt: -1 })
  .lean()

  return (
    <div className="space-y-8">

      <h1 className="text-2xl font-semibold">
        Incident History
      </h1>

      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">

        <table className="w-full text-sm">

          <thead className="bg-gray-50">
            <tr>
              <th className="p-4 text-left">Title</th>
              <th className="p-4 text-left">Severity</th>
              <th className="p-4 text-left">Tools</th>
              <th className="p-4 text-left">Cost</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-left">Notes</th>
            </tr>
          </thead>

          <tbody>

            {incidents.map((inc:any)=>(
              <tr key={inc._id} className="border-t">

                <td className="p-4">{inc.title}</td>

                <td className="p-4 capitalize">
                  {inc.severity}
                </td>

                <td className="p-4 text-xs">
                  {inc.toolsUsed?.length
                    ? inc.toolsUsed.join(", ")
                    : "No tools"}
                </td>

                <td className="p-4">
                  ₹{inc.costImpact || 0}
                </td>

                <td className="p-4 capitalize">
                  {inc.status}
                </td>

                <td className="p-4 text-xs">

                  {inc.resolutionNotes?.length
                    ? inc.resolutionNotes.map(
                        (n:any,i:number)=>(
                          <div key={i}>
                            • {n.note}
                          </div>
                        )
                      )
                    : "No notes"}

                </td>

              </tr>
            ))}

            {incidents.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="p-8 text-center text-gray-500"
                >
                  No completed incidents.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  )
}