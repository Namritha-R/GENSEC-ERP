import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import AuditLog from "@/models/AuditLog"

export default async function AuditLogsPage() {

  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant || tenant.role !== "compliance") return null

  const logs = await AuditLog.find({
    companyId: tenant.companyId,
  })
  .select("action actorEmail entityType createdAt")
  .sort({ createdAt: -1 })
  .lean()

  return (

    <div className="space-y-8">

      <div className="flex justify-between items-center">

        <h1 className="text-2xl font-semibold">
          Audit Logs
        </h1>

        <a
          href="/api/compliance/export-audit-logs"
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm"
        >
          Export CSV
        </a>

      </div>

      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">

        <table className="w-full text-sm">

          <thead className="bg-gray-50 text-left">

            <tr>
              <th className="p-4">Action</th>
              <th className="p-4">Actor</th>
              <th className="p-4">Entity</th>
              <th className="p-4">Time</th>
            </tr>

          </thead>

          <tbody>

            {logs.map((log: any) => {

              const time = log.createdAt
                ? new Date(log.createdAt).toLocaleString()
                : "N/A"

              return (

                <tr key={log._id} className="border-t">

                  <td className="p-4">{log.action}</td>

                  <td className="p-4">{log.actorEmail}</td>

                  <td className="p-4">{log.entityType}</td>

                  <td className="p-4 text-xs text-gray-500">
                    {time}
                  </td>

                </tr>

              )

            })}

            {logs.length === 0 && (

              <tr>

                <td
                  colSpan={4}
                  className="p-8 text-center text-gray-500"
                >
                  No audit logs available
                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>

    </div>

  )

}