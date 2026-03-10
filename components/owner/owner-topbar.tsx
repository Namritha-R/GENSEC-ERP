"use client"

import { UserButton } from "@clerk/nextjs"

export default function OwnerTopbar() {
  return (
    <div className="h-14 bg-white border-b border-zinc-200 flex items-center justify-between px-6">
      <div className="text-sm text-zinc-600">
        Super Admin Control Panel
      </div>

      <UserButton afterSignOutUrl="/" />
    </div>
  )
}