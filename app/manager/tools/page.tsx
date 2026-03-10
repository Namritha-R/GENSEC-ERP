import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Tool from "@/models/Inventory"

export default async function ManagerToolsPage() {
  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const tools = await Tool.find({
    companyId: tenant.companyId,
  }).sort({ createdAt: -1 })

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">
        Tool Management
      </h1>

      {/* Create Tool */}
      <div className="bg-white border rounded-xl shadow-sm p-6">
        <h3 className="font-semibold mb-4">
          Add New Tool
        </h3>

        <form
          action="/api/admin/use-tool"
          method="POST"
          className="flex gap-4"
        >
          <input
            type="hidden"
            name="action"
            value="create"
          />

          <input
            name="name"
            placeholder="Tool Name"
            required
            className="border p-3 rounded w-1/3"
          />

          <input
            name="price"
            type="number"
            placeholder="Price"
            required
            className="border p-3 rounded w-1/4"
          />

          <button className="bg-blue-600 text-white px-6 py-3 rounded">
            Create
          </button>
        </form>
      </div>

      {/* Tool List */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">Tool Name</th>
              <th className="p-4">Price</th>
            </tr>
          </thead>

          <tbody>
            {tools.map((tool: any) => (
              <tr key={tool._id} className="border-t">
                <td className="p-4">{tool.name}</td>
                <td className="p-4">₹ {tool.price}</td>
              </tr>
            ))}

            {tools.length === 0 && (
              <tr>
                <td
                  colSpan={2}
                  className="p-8 text-center text-gray-500"
                >
                  No tools created yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}