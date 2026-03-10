"use client"
import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  FileCheck,
  Building2,
  Settings,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
} from "lucide-react"

export default function OwnerSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const menu = [
    { name: "Overview", href: "/owner/dashboard", icon: LayoutDashboard },
    { name: "Access Requests", href: "/owner/requests", icon: FileCheck },
    { name: "Companies", href: "/owner/companies", icon: Building2 },
    { name: "Settings", href: "/owner/settings", icon: Settings },
    {name: "Audit Logs", href: "/owner/audit", icon: ClipboardList},
  ]

  return (
    <aside className={`${
        collapsed ? "w-20" : "w-64"
      } bg-white border-r border-zinc-200 flex flex-col transition-all duration-300`}>
      <div className="px-6 py-6 text-lg font-semibold">
        GENSEC
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {menu.map((item) => {
          const active = pathname.startsWith(item.href)

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2 rounded-md text-sm transition
                ${
                  active
                    ? "bg-zinc-100 text-zinc-900 font-medium"
                    : "text-zinc-600 hover:bg-zinc-50"
                }`}
            >
              <item.icon className="w-4 h-4" />
              {item.name}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}