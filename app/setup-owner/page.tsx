"use client"

import { useUser } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"

export default function SetupOwnerPage() {
  const { user } = useUser()

  async function handleSetup() {
    const res = await fetch("/api/setup-owner", {
      method: "POST",
    })

    const data = await res.json()
    alert(JSON.stringify(data))
  }

  if (!user) {
    return <div className="p-10">Please login first.</div>
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <Button onClick={handleSetup}>
        Make Me GENSEC Owner
      </Button>
    </div>
  )
}