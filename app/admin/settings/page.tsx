import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Company from "@/models/Company"

export default async function AdminSettings() {
  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const company = await Company.findById(tenant.companyId)

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Company Settings</h2>

      <div className="bg-white p-6 rounded border">
        <p className="font-medium">Company Name</p>
        <p className="text-sm text-gray-500">
          {company?.name}
        </p>
      </div>

      <div className="bg-white p-6 rounded border">
        <p className="font-medium">Description</p>
        <p className="text-sm text-gray-500">
          {company?.description}
        </p>
      </div>
    </div>
  )
}