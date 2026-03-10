import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import Inventory from "@/models/Inventory"
import AuditLog from "@/models/AuditLog"
import { getCurrentTenant } from "@/lib/getCurrentTenant"

export async function POST(req: Request) {
  await connectDB()
  const form = await req.formData()

  const toolName = form.get("toolName") as string
  const cost = Number(form.get("cost"))

  const tenant = await getCurrentTenant()
  if (!tenant) return NextResponse.redirect("/sign-in")

  await Inventory.create({
    toolName,
    cost,
    companyId: tenant.companyId,
  })

  await AuditLog.create({
    companyId: tenant.companyId,
    action: "TOOL_CREATED",
    performedBy: tenant.userId,
    details: { toolName, cost },
  })

  return NextResponse.redirect(
    new URL("/admin/inventory", req.url)
  )
}