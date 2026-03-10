import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Team from "@/models/Team"

export default async function AddEmployeePage() {
  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const teams = await Team.find({
    companyId: tenant.companyId,
  })

  return (
    <div className="max-w-xl space-y-6">
      <h2 className="text-2xl font-semibold">
        Add Employee
      </h2>

      <form
        action="/api/admin/create-employee"
        method="POST"
        className="space-y-4 bg-white p-6 rounded-xl border shadow-sm"
      >
        <input
          name="name"
          placeholder="Full Name"
          required
          className="w-full border p-3 rounded"
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="w-full border p-3 rounded"
        />

        <select
          name="role"
          className="w-full border p-3 rounded"
        >
          <option value="manager">Manager</option>
          <option value="analyst">Security Analyst</option>
          <option value="responder">Incident Responder</option>
          <option value="compliance">Compliance Officer</option>
          <option value="hr">HR</option>
        </select>

        <select
          name="teamId"
          className="w-full border p-3 rounded"
        >
          <option value="">No Team</option>
          {teams.map((team: any) => (
            <option
              key={team._id.toString()}
              value={team._id.toString()}
            >
              {team.name}
            </option>
          ))}
        </select>

        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">
          Create Employee
        </button>
      </form>
    </div>
  )
}