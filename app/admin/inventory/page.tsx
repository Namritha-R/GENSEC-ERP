import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Inventory from "@/models/Inventory"
import Incident from "@/models/Incident"
import Link from "next/link"

export default async function InventoryPage() {
  await connectDB()

  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const tools = await Inventory.find({
    companyId: tenant.companyId,
  }).lean()

  const toolsWithUsage = await Promise.all(
    tools.map(async (tool: any) => {
      const usageCount = await Incident.countDocuments({
        companyId: tenant.companyId,
        toolsUsed: tool._id,
      })

      return { ...tool, usageCount }
    })
  )

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">
          Inventory
        </h2>

        <Link
          href="/admin/inventory/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition"
        >
          + Add Tool
        </Link>
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">Tool Name</th>
              <th className="p-4">Cost</th>
              <th className="p-4">Usage Count</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {toolsWithUsage.map((tool: any) => (
              <tr key={tool._id.toString()} className="border-t">
                <td className="p-4">{tool.name}</td>

                <td className="p-4">₹{tool.price}</td>

                <td className="p-4">{tool.usageCount}</td>

                <td className="p-4">
                  {/* DELETE TOOL */}
                  <form action="/api/admin/use-tool" method="POST">
                    <input
                      type="hidden"
                      name="action"
                      value="delete"
                    />

                    <input
                      type="hidden"
                      name="toolId"
                      value={tool._id.toString()}
                    />

                    <button className="text-red-500 hover:underline">
                      Delete
                    </button>
                  </form>
                </td>
              </tr>
            ))}

            {tools.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="p-8 text-center text-gray-500"
                >
                  No tools added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}