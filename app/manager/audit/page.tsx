import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import AuditLog from "@/models/AuditLog"

export default async function ManagerAudit() {
  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const logs = await AuditLog.find({
    companyId: tenant.companyId,
  })
    .sort({ timestamp: -1 })
    .limit(100)

  return (
    <div>
      <h2 className="text-xl font-semibold mb-6">
        Audit Logs (Read Only)
      </h2>

      <div className="bg-white border rounded p-6">
        {logs.map((log: any) => (
          <div key={log._id} className="border-b py-3 text-sm">
            <div>
              {new Date(log.timestamp).toLocaleString()}
            </div>
            <div className="font-medium">
              {log.action}
            </div>
            <div className="text-gray-500">
              {log.actorEmail}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}