import { connectDB } from "@/lib/db"
import AuditLog from "@/models/AuditLog"

export default async function AuditPage() {
  await connectDB()

  const logs = await AuditLog.find({
    // Only platform-level logs (no tenant logs)
    $or: [
      { companyId: { $exists: false } },
      { action: { 
          $in: [
            "ACCESS_REQUEST_APPROVED",
            "COMPANY_CREATED",
            "COMPANY_ACTIVATED",
            "COMPANY_SUSPENDED",
          ]
        }
      }
    ]
  })
    .sort({ timestamp: -1 })
    .limit(100)

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">
        Owner Audit Logs
      </h1>

      <div className="bg-white border rounded-md divide-y">
        {logs.map((log: any) => (
          <div key={log._id} className="p-4 text-sm">
            <div className="flex justify-between">
              <span className="font-medium">{log.action}</span>
              <span className="text-zinc-500">
                {new Date(log.timestamp || log.createdAt).toLocaleString()}
              </span>
            </div>

            <div className="text-zinc-500 mt-1">
              By: {log.actorEmail || "System"}
            </div>

            <div className="text-zinc-500">
              Entity: {log.entityType || "Platform"}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}