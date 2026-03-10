import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import Inventory from "@/models/Inventory"
import { getCurrentTenant } from "@/lib/getCurrentTenant"

export async function GET() {

  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    )
  }

  const tools = await Inventory.find({
    companyId: tenant.companyId,
  }).lean()

  return NextResponse.json(tools)
}