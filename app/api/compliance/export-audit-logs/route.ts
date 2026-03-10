import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import AuditLog from "@/models/AuditLog"

export async function GET() {

  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant || tenant.role !== "compliance") {
    return new Response("Unauthorized", { status: 401 })
  }

  const logs = await AuditLog.find({
    companyId: tenant.companyId,
  })
  .select("action actorEmail entityType createdAt")
  .sort({ createdAt: -1 })
  .lean()

  let csv = "Action,Actor,Entity,Time\n"

  logs.forEach((log:any) => {

    const time = log.createdAt
      ? new Date(log.createdAt).toISOString()
      : ""

    csv += `${log.action},${log.actorEmail},${log.entityType},${time}\n`
  })

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition":
        "attachment; filename=audit_logs.csv",
    },
  })
}