"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { SignOutButton } from "@clerk/nextjs"
import { ShieldCheck, LogOut } from "lucide-react"

export default function AdminSidebar() {
  const pathname = usePathname()

  const menu = [
    { name: "Overview", href: "/admin/dashboard" },
    { name: "Employees", href: "/admin/employees" },
    { name: "Teams", href: "/admin/teams" },
    { name: "Incidents", href: "/admin/incidents" },
    { name: "Finance", href: "/admin/finance" },
    { name: "Inventory", href: "/admin/inventory" },
    { name: "Compliance", href: "/admin/compliance" },
    { name: "Audit Logs", href: "/admin/audit" },
    { name: "Settings", href: "/admin/settings" },
  ]

  return (
    <aside className="w-64 bg-white border-r flex flex-col">
      
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b font-semibold text-lg">
        <ShieldCheck className="w-5 h-5 mr-2 text-blue-600" />
        GENSEC
      </div>

      {/* Menu */}
      <nav className="flex-1 p-4 space-y-1">
        {menu.map((item) => {
          const active = pathname.startsWith(item.href)

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`block px-4 py-2 rounded-md text-sm transition ${
                active
                  ? "bg-blue-50 text-blue-600 font-medium"
                  : "text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* Sign Out */}
      <div className="p-4 border-t">
        <SignOutButton>
          <button className="w-full flex items-center justify-center gap-2 text-sm px-4 py-2 rounded-md text-red-600 hover:bg-red-50 transition">
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </SignOutButton>
      </div>

    </aside>
  )
}