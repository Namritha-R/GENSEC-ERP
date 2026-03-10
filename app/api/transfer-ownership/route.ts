import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import { auth, clerkClient } from "@clerk/nextjs/server"
import SystemOwner from "@/models/SystemOwner"

export async function POST(req: Request) {
  await connectDB()

  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const { email } = body

  if (!email) {
    return NextResponse.json({ error: "Email required" }, { status: 400 })
  }

  // Verify current owner
  const currentOwner = await SystemOwner.findOne({ clerkUserId: userId })
  if (!currentOwner) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const client = await clerkClient()

  // Find user in Clerk
  const users = await client.users.getUserList({
    emailAddress: [email],
  })

  if (users.data.length === 0) {
    return NextResponse.json(
      { error: "User not found in system" },
      { status: 404 }
    )
  }

  const newOwnerUser = users.data[0]

  // Replace owner
  currentOwner.clerkUserId = newOwnerUser.id
  currentOwner.email = email
  currentOwner.fullName =
    `${newOwnerUser.firstName || ""} ${newOwnerUser.lastName || ""}`.trim()

  await currentOwner.save()

  return NextResponse.json({
    success: true,
    logout: true,
    message: "Ownership transferred successfully",
  })
}