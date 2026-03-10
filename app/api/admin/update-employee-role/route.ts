import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import Employee from "@/models/Employee"
import AuditLog from "@/models/AuditLog"
import { getCurrentTenant } from "@/lib/getCurrentTenant"

export async function POST(req: Request) {
  try {
    await connectDB()

    const form = await req.formData()
    const employeeId = form.get("employeeId") as string
    const newRole = form.get("role") as string

    if (!employeeId || !newRole) {
      return NextResponse.json(
        { error: "Invalid data" },
        { status: 400 }
      )
    }

    const tenant = await getCurrentTenant()
    if (!tenant) {
      return NextResponse.redirect(new URL("/sign-in", req.url))
    }

    const employee = await Employee.findById(employeeId)

    if (!employee) {
      return NextResponse.json(
        { error: "Employee not found" },
        { status: 404 }
      )
    }

    // 🔐 Tenant isolation
    if (employee.companyId.toString() !== tenant.companyId.toString()) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // 🔐 HR cannot modify Admin or Owner
    if (
      tenant.role === "hr" &&
      ["admin", "owner"].includes(employee.role.toLowerCase())
    ) {
      return NextResponse.json(
        { error: "HR cannot modify Admin or Owner" },
        { status: 403 }
      )
    }

    employee.role = newRole
    await employee.save()

    await AuditLog.create({
      companyId: tenant.companyId,
      actorId: tenant.userId,
      actorEmail: tenant.email,
      action: "EMPLOYEE_ROLE_UPDATED",
      entityType: "Employee",
      entityId: employeeId,
      metadata: { newRole },
    })

    return NextResponse.redirect(
      new URL("/hr/employees", req.url)
    )
  } catch (error) {
    console.error("UPDATE ROLE ERROR:", error)

    return NextResponse.json(
      { error: "Update failed" },
      { status: 500 }
    )
  }
}