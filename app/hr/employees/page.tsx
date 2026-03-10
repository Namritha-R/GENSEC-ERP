import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Employee from "@/models/Employee"
import Team from "@/models/Team"

export default async function HREmployeesPage() {
  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const employees = await Employee.find({
    companyId: tenant.companyId,
  })

  const teams = await Team.find({
    companyId: tenant.companyId,
  })

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">
        Employee Management
      </h1>

      {/* =========================
          ADD EMPLOYEE FORM
      ========================== */}
      <div className="bg-white rounded-xl border shadow-sm p-6">
        <h3 className="font-semibold mb-4">
          Add New Employee
        </h3>

        <form
          action="/api/admin/create-employee"
          method="POST"
          className="grid grid-cols-4 gap-4"
        >
          <input
            name="name"
            placeholder="Full Name"
            required
            className="border p-3 rounded"
          />

          <input
            name="email"
            type="email"
            placeholder="Email"
            required
            className="border p-3 rounded"
          />

          <select
            name="role"
            required
            className="border p-3 rounded"
          >
            <option value="">Select Role</option>
            <option value="manager">Manager</option>
            <option value="analyst">Analyst</option>
            <option value="responder">Responder</option>
            <option value="compliance">Compliance</option>
            <option value="hr">HR</option>
          </select>

          <select
            name="teamId"
            className="border p-3 rounded"
          >
            <option value="">Assign Team (Optional)</option>
            {teams.map((team: any) => (
              <option key={team._id.toString()} value={team._id.toString()}>
                {team.name}
              </option>
            ))}
          </select>

          <button className="col-span-4 bg-blue-600 text-white py-3 rounded">
            Create Employee
          </button>
        </form>
      </div>

      {/* =========================
          EMPLOYEE TABLE
      ========================== */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Team</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
  {employees.map((emp: any) => {
    const protectedRole =
      emp.role?.toLowerCase() === "admin" ||
      emp.role?.toLowerCase() === "owner"

    return (
      <tr key={emp._id} className="border-t">
        <td className="p-4">{emp.name}</td>
        <td className="p-4">{emp.email}</td>
        <td className="p-4 capitalize">
          {emp.role}
        </td>
        <td className="p-4">
          {emp.teamId ? emp.teamId.toString() : "—"}
        </td>

        <td className="p-4 flex gap-3 items-center">
          {protectedRole ? (
            <span className="text-xs text-gray-400">
              Protected
            </span>
          ) : (
            <>
              {/* CHANGE ROLE */}
              <form
                action="/api/admin/update-employee-role"
                method="POST"
                className="flex items-center gap-2"
              >
                <input
                  type="hidden"
                  name="employeeId"
                  value={emp._id.toString()}
                />
                <select
                  name="role"
                  defaultValue={emp.role}
                  className="border p-2 rounded text-xs"
                >
                  <option value="manager">Manager</option>
                  <option value="analyst">Analyst</option>
                  <option value="responder">Responder</option>
                  <option value="compliance">Compliance</option>
                  <option value="hr">HR</option>
                </select>
                <button className="text-blue-600 text-xs">
                  Update
                </button>
              </form>

              {/* DELETE */}
              <form
                action="/api/admin/delete-employee"
                method="POST"
              >
                <input
                  type="hidden"
                  name="employeeId"
                  value={emp._id.toString()}
                />
                <button className="text-red-600 text-xs">
                  Delete
                </button>
              </form>
            </>
          )}
        </td>
      </tr>
    )
  })}

  {employees.length === 0 && (
    <tr>
      <td
        colSpan={5}
        className="p-8 text-center text-gray-500"
      >
        No employees found.
      </td>
    </tr>
  )}
</tbody>
        </table>
      </div>
    </div>
  )
}