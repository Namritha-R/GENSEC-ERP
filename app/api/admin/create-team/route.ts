import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import Team from "@/models/Team"
import AuditLog from "@/models/AuditLog"
import { getCurrentTenant } from "@/lib/getCurrentTenant"

export async function POST(req: Request) {
  await connectDB()

  const tenant = await getCurrentTenant()
  if (!tenant || !["admin", "hr"].includes(tenant.role!)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  const form = await req.formData()
  const name = form.get("name") as string

  if (!name) {
    return NextResponse.json({ error: "Team name required" }, { status: 400 })
  }

  await Team.create({
    name,
    companyId: tenant.companyId,
  })

  await AuditLog.create({
    companyId: tenant.companyId,
    actorId: tenant.userId,
    actorEmail: tenant.email,
    action: "TEAM_CREATED",
    entityType: "Team",
    metadata: { name },
  })

  // Redirect based on role
  const redirectPath =
    tenant.role === "admin" ? "/admin/teams" : "/hr/teams"

  return NextResponse.redirect(
    new URL(redirectPath, req.url)
  )
}