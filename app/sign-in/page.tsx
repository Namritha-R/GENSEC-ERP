'use client'
import { SignIn } from "@clerk/nextjs"

export default function Page() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40">
      <SignIn 
      fallbackRedirectUrl="/dashboard"
      routing="hash"/>
    </div>
  )
}