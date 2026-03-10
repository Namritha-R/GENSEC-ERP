import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Team from "@/models/Team"

export default async function NewIncidentPage() {
  await connectDB()

  const tenant = await getCurrentTenant()
  if (!tenant) return null

  // ✅ Use lean() to get plain objects
  const teamsRaw = await Team.find({
    companyId: tenant.companyId,
  }).lean()

  // ✅ Convert ObjectId to string
  const teams = teamsRaw.map((team: any) => ({
    ...team,
    _id: team._id.toString(),
  }))

  return (
    <div className="max-w-xl space-y-6">
      <h2 className="text-2xl font-semibold">
        Log New Incident
      </h2>

      <form
        action="/api/admin/create-incident"
        method="POST"
        className="space-y-4 bg-white p-6 rounded-xl border shadow-sm"
      >
        <input
          name="title"
          placeholder="Incident Title"
          required
          className="w-full border p-3 rounded"
        />

        <textarea
          name="description"
          placeholder="Description"
          required
          className="w-full border p-3 rounded"
        />

        <select
          name="severity"
          className="w-full border p-3 rounded"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <select
          name="teamId"
          className="w-full border p-3 rounded"
        >
          <option value="">Unassigned</option>
          {teams.map((team: any) => (
            <option
              key={team._id}
              value={team._id}
            >
              {team.name}
            </option>
          ))}
        </select>

        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">
          Create Incident
        </button>
      </form>
    </div>
  )
}