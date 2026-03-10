import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import DepartmentBudget from "@/models/DepartmentBudget"
import AuditLog from "@/models/AuditLog"

export async function POST(req: Request) {

  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant || tenant.role !== "manager") {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    )
  }

  const form = await req.formData()

  const budgetId = form.get("budgetId") as string
  const allocated = Number(form.get("allocated"))

  const budget = await DepartmentBudget.findById(budgetId)

  if (!budget) {
    return NextResponse.json(
      { error: "Budget not found" },
      { status: 404 }
    )
  }

  budget.allocated = allocated
  await budget.save()

  await AuditLog.create({
    companyId: tenant.companyId,
    actorId: tenant.userId,
    actorEmail: tenant.email,
    action: "BUDGET_UPDATED_BY_MANAGER",
    entityType: "DepartmentBudget",
    entityId: budget._id.toString(),
    metadata: {
      department: budget.department,
      amount: allocated,
    },
  })

  return NextResponse.redirect(
    new URL("/manager/budget", req.url)
  )
}