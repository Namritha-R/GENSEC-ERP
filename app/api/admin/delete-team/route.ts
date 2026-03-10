import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import Team from "@/models/Team"
import AuditLog from "@/models/AuditLog"
import { getCurrentTenant } from "@/lib/getCurrentTenant"

export async function POST(req: Request) {
  await connectDB()

  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")

  const tenant = await getCurrentTenant()
  if (!tenant) return NextResponse.redirect("/sign-in")

  await Team.findByIdAndDelete(id)

  await AuditLog.create({
    companyId: tenant.companyId,
    action: "TEAM_DELETED",
    performedBy: tenant.userId,
    details: { teamId: id },
  })

  return NextResponse.redirect(
    new URL("/admin/teams", req.url)
  )
}