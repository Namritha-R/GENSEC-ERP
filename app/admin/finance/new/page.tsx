import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Team from "@/models/Team"

export default async function ConfigureBudgetPage() {

  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const teams = await Team.find({
    companyId: tenant.companyId
  })

  return (
    <div className="max-w-xl space-y-6">

      <h2 className="text-2xl font-semibold">
        Configure Department Budget
      </h2>

      <form
        action="/api/admin/create-budget"
        method="POST"
        className="space-y-4 bg-white p-6 rounded-xl border shadow-sm"
      >

        {/* TEAM SELECT */}

        <select
          name="department"
          required
          className="w-full border p-3 rounded"
        >

          <option value="">Select Team</option>

          {teams.map((team:any)=>(
            <option key={team._id} value={team.name}>
              {team.name}
            </option>
          ))}

        </select>

        <select
          name="period"
          className="w-full border p-3 rounded"
        >
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </select>

        <input
          type="number"
          name="allocated"
          placeholder="Allocated Budget"
          required
          className="w-full border p-3 rounded"
        />

        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">
          Save Budget
        </button>

      </form>

    </div>
  )
}