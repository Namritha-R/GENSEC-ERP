import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Team from "@/models/Team"
import Employee from "@/models/Employee"

export default async function HRTeamsPage() {
  await connectDB()

  const tenant = await getCurrentTenant()
  if (!tenant || tenant.role !== "hr") return null

  // Fetch teams
  const teams = await Team.find({
    companyId: tenant.companyId,
  }).lean()

  // Attach employee count to each team
  const teamsWithCounts = await Promise.all(
    teams.map(async (team: any) => {
      const count = await Employee.countDocuments({
        companyId: tenant.companyId,
        teamId: team._id,
      })

      return {
        ...team,
        _id: team._id.toString(),
        employeeCount: count,
      }
    })
  )

  return (
    <div className="space-y-8">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold">
          Team Management
        </h1>
        <p className="text-sm text-gray-500">
          Create and manage company teams
        </p>
      </div>

      {/* ========================
          CREATE TEAM
      ========================= */}
      <div className="bg-white p-6 rounded-xl border shadow-sm">
        <h3 className="font-semibold mb-4">
          Create New Team
        </h3>

        <form
          action="/api/admin/create-team"
          method="POST"
          className="flex gap-4"
        >
          <input
            name="name"
            placeholder="Team Name"
            required
            className="border p-3 rounded w-full"
          />

          <button className="bg-blue-600 text-white px-6 rounded">
            Create
          </button>
        </form>
      </div>

      {/* ========================
          TEAMS TABLE
      ========================= */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">Team Name</th>
              <th className="p-4">Employees</th>
              <th className="p-4">Created</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {teamsWithCounts.map((team: any) => (
              <tr key={team._id} className="border-t">
                <td className="p-4 font-medium">
                  {team.name}
                </td>

                <td className="p-4">
                  {team.employeeCount}
                </td>

                <td className="p-4">
                  {new Date(team.createdAt).toLocaleDateString()}
                </td>

                <td className="p-4">
                  {team.employeeCount > 0 ? (
                    <span className="text-xs text-gray-400">
                      Cannot delete (employees assigned)
                    </span>
                  ) : (
                    <form
                      action="/api/admin/delete-team"
                      method="POST"
                    >
                      <input
                        type="hidden"
                        name="teamId"
                        value={team._id}
                      />
                      <button className="text-red-600 text-sm hover:underline">
                        Delete
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}

            {teamsWithCounts.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="p-8 text-center text-gray-500"
                >
                  No teams created yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  )
}