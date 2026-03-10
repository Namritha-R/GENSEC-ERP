import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Incident from "@/models/Incident"
import AuditLog from "@/models/AuditLog"
import Employee from "@/models/Employee"
import mongoose from "mongoose"
import { runComplianceEngine } from "@/lib/complianceEngine"
export async function POST(req: Request) {
  try {
    await connectDB()

    const tenant = await getCurrentTenant()

    // 🔐 Role protection
    if (!tenant || !["admin", "analyst"].includes(tenant.role!)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const form = await req.formData()

    const title = form.get("title") as string
    const description = form.get("description") as string
    const severity = form.get("severity") as string
    const teamIdRaw = form.get("teamId") as string | null

    let teamId = null

    // 🔹 Admin assigns team manually
    if (teamIdRaw && mongoose.Types.ObjectId.isValid(teamIdRaw)) {
      teamId = new mongoose.Types.ObjectId(teamIdRaw)
    }

    // 🔹 Analyst incidents automatically use their team
    if (tenant.role === "analyst") {
      const employee = await Employee.findOne({
        companyId: tenant.companyId,
        email: tenant.email,
      })

      if (employee?.teamId) {
        teamId = employee.teamId
      }
    }

    // ✅ Validation
    if (!title || !severity) {
      return NextResponse.json(
        { error: "Title and severity required" },
        { status: 400 }
      )
    }

    if (!["low", "medium", "high"].includes(severity)) {
      return NextResponse.json(
        { error: "Invalid severity level" },
        { status: 400 }
      )
    }

    // 🔥 SLA Calculation
    const now = new Date()
    let deadline: Date

    switch (severity) {
      case "high":
        deadline = new Date(now.getTime() + 4 * 60 * 60 * 1000)
        break
      case "medium":
        deadline = new Date(now.getTime() + 24 * 60 * 60 * 1000)
        break
      default:
        deadline = new Date(now.getTime() + 48 * 60 * 60 * 1000)
    }

    const incident = await Incident.create({
      companyId: tenant.companyId,
      title,
      description: description || "",
      severity,
      status: "open",
      teamId,
      createdBy: tenant.userId,
      costImpact: 0,
      slaDeadline: deadline,
      slaBreached: false,
      createdAt: now,
    })

    // 📜 Audit Log
    await AuditLog.create({
      companyId: tenant.companyId,
      actorId: tenant.userId,
      actorEmail: tenant.email,
      action: "INCIDENT_CREATED",
      entityType: "Incident",
      entityId: incident._id.toString(),
      metadata: {
        title,
        severity,
        teamAssigned: teamId || "Unassigned",
      },
      timestamp: now,
    })
    await runComplianceEngine(tenant.companyId.toString())
    const redirectPath =
      tenant.role === "admin"
        ? "/admin/incidents"
        : "/analyst"

    return NextResponse.redirect(
      new URL(redirectPath, req.url)
    )
  } catch (error) {
    console.error("Create Incident Error:", error)

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}