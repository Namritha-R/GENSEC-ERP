import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import AuditLog from "@/models/AuditLog"
import Link from "next/link"

interface Props {
  searchParams: Promise<{
    action?: string
    actor?: string
  }>
}

export default async function AuditPage({ searchParams }: Props) {
  await connectDB()

  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const params = await searchParams

  const actionFilter = params?.action?.trim()
  const actorFilter = params?.actor?.trim()

  const isFiltering = !!actionFilter || !!actorFilter

  const query: any = {
    companyId: tenant.companyId,
  }

  if (actionFilter) {
    query.action = {
      $regex: actionFilter,
      $options: "i",
    }
  }

  if (actorFilter) {
    query.actorEmail = {
      $regex: actorFilter,
      $options: "i",
    }
  }

  const logs = await AuditLog.find(query)
    .sort({ timestamp: -1 })
    .limit(100)
    .lean()

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold">
        Audit Logs
      </h2>

      {/* Filter Bar */}
      <form
        method="GET"
        className="flex gap-4 bg-white p-4 border rounded-lg shadow-sm items-center"
      >
        <input
          name="action"
          placeholder="Filter by action"
          defaultValue={actionFilter || ""}
          className="border p-2 rounded w-1/3"
        />

        <input
          name="actor"
          placeholder="Filter by user email"
          defaultValue={actorFilter || ""}
          className="border p-2 rounded w-1/3"
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          Filter
        </button>

        {/* ✅ Clear Filter Button */}
        {isFiltering && (
          <Link
            href="/admin/audit"
            className="text-red-500 font-medium hover:underline"
          >
            ✕ Clear
          </Link>
        )}
      </form>

      {/* Logs Table */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">Time</th>
              <th className="p-4">User</th>
              <th className="p-4">Action</th>
              <th className="p-4">Entity</th>
              <th className="p-4">Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log: any) => (
              <tr key={log._id.toString()} className="border-t">
                <td className="p-4">
                  {new Date(log.timestamp).toLocaleString()}
                </td>
                <td className="p-4">
                  {log.actorEmail || "-"}
                </td>
                <td className="p-4 font-medium">
                  {log.action}
                </td>
                <td className="p-4">
                  {log.entityType}
                </td>
                <td className="p-4 text-xs text-gray-600">
                  {log.metadata
                    ? JSON.stringify(log.metadata)
                    : "-"}
                </td>
              </tr>
            ))}

            {logs.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="p-8 text-center text-gray-500"
                >
                  No logs found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}