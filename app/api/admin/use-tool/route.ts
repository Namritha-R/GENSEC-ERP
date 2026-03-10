import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Tool from "@/models/Inventory"
import Incident from "@/models/Incident"
import DepartmentBudget from "@/models/DepartmentBudget"
import Employee from "@/models/Employee"
import AuditLog from "@/models/AuditLog"

export async function POST(req: Request) {
  try {

    await connectDB()

    const tenant = await getCurrentTenant()

    if (!tenant) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const contentType = req.headers.get("content-type")

    let body: any

    if (contentType?.includes("application/json")) {
      body = await req.json()
    } else {
      const form = await req.formData()
      body = Object.fromEntries(form.entries())
    }

    const { action, toolId, incidentId, name } = body
    const price = Number(body.price)

    // ======================================
    // 🔹 CREATE TOOL
    // ======================================

    if (action === "create") {

      if (!["admin", "manager"].includes(tenant.role!)) {
        return NextResponse.json(
          { error: "Not allowed to create tool" },
          { status: 403 }
        )
      }

      if (!name || !price) {
        return NextResponse.json(
          { error: "Tool name and price required" },
          { status: 400 }
        )
      }

      const tool = await Tool.create({
        companyId: tenant.companyId,
        name,
        price,
      })

      await AuditLog.create({
        companyId: tenant.companyId,
        actorId: tenant.userId,
        actorEmail: tenant.email,
        action: "TOOL_CREATED",
        entityType: "Tool",
        entityId: tool._id.toString(),
        metadata: { name, price },
      })

      return NextResponse.redirect(
        new URL("/admin/inventory", req.url)
      )
    }

    // ======================================
    // 🔹 DELETE TOOL
    // ======================================

    if (action === "delete") {

      if (tenant.role !== "admin") {
        return NextResponse.json(
          { error: "Only admin can delete tools" },
          { status: 403 }
        )
      }

      const tool = await Tool.findOneAndDelete({
        _id: toolId,
        companyId: tenant.companyId,
      })

      if (!tool) {
        return NextResponse.json(
          { error: "Tool not found" },
          { status: 404 }
        )
      }

      await AuditLog.create({
        companyId: tenant.companyId,
        actorId: tenant.userId,
        actorEmail: tenant.email,
        action: "TOOL_DELETED",
        entityType: "Tool",
        entityId: tool._id.toString(),
        metadata: {
          name: tool.name,
          price: tool.price,
        },
      })

      return NextResponse.redirect(
        new URL("/admin/inventory", req.url)
      )
    }

    // ======================================
    // 🔹 USE TOOL
    // ======================================

    if (!["admin", "manager", "responder"].includes(tenant.role!)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    if (!toolId || !incidentId) {
      return NextResponse.json(
        { error: "Tool ID and Incident ID required" },
        { status: 400 }
      )
    }

    const tool = await Tool.findOne({
      _id: toolId,
      companyId: tenant.companyId,
    })

    const incident = await Incident.findOne({
      _id: incidentId,
      companyId: tenant.companyId,
    })

    if (!tool || !incident) {
      return NextResponse.json(
        { error: "Invalid tool or incident" },
        { status: 404 }
      )
    }

    // Prevent duplicate tool usage
    if (!incident.toolsUsed) {
      incident.toolsUsed = []
    }

    if (!incident.toolsUsed.includes(tool._id)) {

      incident.toolsUsed.push(tool._id)

      incident.costImpact =
        (incident.costImpact || 0) + tool.price

      await incident.save()

      // 🔹 Update Team Budget

      const employee = await Employee.findOne({
        companyId: tenant.companyId,
        email: tenant.email,
      }).populate("teamId", "name")

      const teamName = (employee?.teamId as any)?.name

      if (teamName) {

        await DepartmentBudget.updateOne(
          {
            companyId: tenant.companyId,
            department: teamName,
          },
          {
            $inc: { spent: tool.price },
          }
        )

      }

      // 🔹 Audit Log

      await AuditLog.create({
        companyId: tenant.companyId,
        actorId: tenant.userId,
        actorEmail: tenant.email,
        action: "TOOL_USED",
        entityType: "Incident",
        entityId: incident._id.toString(),
        metadata: {
          toolName: tool.name,
          toolPrice: tool.price,
        },
      })

    }

    return NextResponse.json({ success: true })

  } catch (error) {

    console.error("Use Tool Error:", error)

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}