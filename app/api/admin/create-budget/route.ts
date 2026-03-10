import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import DepartmentBudget from "@/models/DepartmentBudget"
import AuditLog from "@/models/AuditLog"

export async function POST(req: Request) {
  try {
    await connectDB()

    const tenant = await getCurrentTenant()
    if (!tenant || !["admin", "manager"].includes(tenant.role!)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const form = await req.formData()

    const department = form.get("department") as string
    const amount = form.get("allocated") as string
    const type = form.get("period") as string

    if (!department || !amount || !type) {
      return NextResponse.json(
        { error: "All fields required" },
        { status: 400 }
      )
    }

    const budget = await DepartmentBudget.create({
      companyId: tenant.companyId,
      department,
      allocated: Number(amount),
      period: type,
      spent: 0,
      createdBy: tenant.userId,
    })

    await AuditLog.create({
      companyId: tenant.companyId,
      actorId: tenant.userId,
      actorEmail: tenant.email,
      action: "BUDGET_CREATED",
      entityType: "DepartmentBudget",
      entityId: budget._id.toString(),
      metadata: {
        department,
        amount,
        period: type,
      },
    })

    return NextResponse.redirect(
      new URL("/admin/finance", req.url)
    )

  } catch (error) {
    console.error("Create Budget Error:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}