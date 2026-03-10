import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Team from "@/models/Team"
import Employee from "@/models/Employee"
import Link from "next/link"

export default async function TeamsPage() {
  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const teams = await Team.find({
    companyId: tenant.companyId,
  })

  const teamsWithMembers = await Promise.all(
    teams.map(async (team: any) => {
      const members = await Employee.countDocuments({
        teamId: team._id,
      })
      return { ...team.toObject(), members }
    })
  )

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">
          Teams
        </h2>

        <Link
          href="/admin/teams/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition"
        >
          + Create Team
        </Link>
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">Team Name</th>
              <th className="p-4">Members</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {teamsWithMembers.map((team: any) => (
              <tr key={team._id} className="border-t">
                <td className="p-4">{team.name}</td>
                <td className="p-4">{team.members}</td>
                <td className="p-4">
                  <form
                    action={`/api/admin/delete-team?id=${team._id}`}
                    method="POST"
                  >
                    <button className="text-red-500 hover:underline">
                      Delete
                    </button>
                  </form>
                </td>
              </tr>
            ))}

            {teams.length === 0 && (
              <tr>
                <td
                  colSpan={3}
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