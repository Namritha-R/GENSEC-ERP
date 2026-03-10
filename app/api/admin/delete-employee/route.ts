import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import Employee from "@/models/Employee"
import AuditLog from "@/models/AuditLog"
import { getCurrentTenant } from "@/lib/getCurrentTenant"

export async function POST(req: Request) {
  try {
    await connectDB()

    const form = await req.formData()
    const id = form.get("employeeId") as string

    if (!id) {
      return NextResponse.json(
        { error: "Employee ID required" },
        { status: 400 }
      )
    }

    const tenant = await getCurrentTenant()
    if (!tenant) {
      return NextResponse.redirect(new URL("/sign-in", req.url))
    }

    const employee = await Employee.findById(id)

    if (!employee) {
      return NextResponse.json(
        { error: "Employee not found" },
        { status: 404 }
      )
    }

    // 🔐 Tenant isolation
    if (employee.companyId.toString() !== tenant.companyId.toString()) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      )
    }

    // 🔐 HR cannot delete Admin or Owner
    if (
      tenant.role === "hr" &&
      ["admin", "owner"].includes(employee.role.toLowerCase())
    ) {
      return NextResponse.json(
        { error: "HR cannot delete Admin or Owner" },
        { status: 403 }
      )
    }

    // 🔐 Prevent self delete
    if (employee.email === tenant.email) {
      return NextResponse.json(
        { error: "You cannot delete yourself" },
        { status: 403 }
      )
    }

    await Employee.findByIdAndDelete(id)

    await AuditLog.create({
      companyId: tenant.companyId,
      actorId: tenant.userId,
      actorEmail: tenant.email,
      action: "EMPLOYEE_DELETED",
      entityType: "Employee",
      entityId: id,
    })

    return NextResponse.redirect(
      new URL("/hr/employees", req.url)
    )
  } catch (error: any) {
    console.error("DELETE EMPLOYEE ERROR:", error)

    return NextResponse.json(
      { error: "Delete failed" },
      { status: 500 }
    )
  }
}