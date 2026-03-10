import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import AccessRequest from "@/models/AccessRequest"

export async function POST(req: Request) {
  await connectDB()

  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")

  const request = await AccessRequest.findById(id)
  if (!request) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 })
  }

  request.status = "rejected"
  await request.save()

  return NextResponse.redirect(new URL("/owner/dashboard", req.url))
}