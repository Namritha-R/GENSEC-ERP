import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import AccessRequest from "@/models/AccessRequest"

export async function POST(req: Request) {
  try {
    await connectDB()
    const body = await req.json()

    await AccessRequest.create({
      companyName: body.companyName,
      description: body.description,
      adminName: body.adminName,
      adminEmail: body.adminEmail,
    })

    return NextResponse.json({ message: "Request Created" })
  } catch (error) {
    return NextResponse.json({ error: "Failed" }, { status: 500 })
  }
}