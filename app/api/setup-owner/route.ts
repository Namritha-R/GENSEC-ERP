import { NextResponse } from "next/server"
import { auth, currentUser } from "@clerk/nextjs/server"
import { connectDB } from "@/lib/db"
import SystemOwner from "@/models/SystemOwner"

export async function POST() {
  await connectDB()

  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const existingOwner = await SystemOwner.findOne()
  if (existingOwner) {
    return NextResponse.json({ message: "Owner already exists" })
  }

  const user = await currentUser()
  if (!user) {
    return NextResponse.json({ error: "User data not found" }, { status: 404 })
  }

  await SystemOwner.create({
    clerkUserId: user.id,
    email: user.emailAddresses[0].emailAddress,
    fullName: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(),
  })

  return NextResponse.json({ message: "You are now the GENSEC Owner" })
}