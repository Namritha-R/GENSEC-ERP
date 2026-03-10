import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import Employee from "@/models/Employee"
import Link from "next/link"

export default async function EmployeesPage() {
  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const employees = await Employee.find({
    companyId: tenant.companyId,
  }).populate("teamId")   // ✅ now works

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">
          Employees
        </h2>

        <Link
          href="/admin/employees/new"
          className="bg-blue-600 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition"
        >
          + Add Employee
        </Link>
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-zinc-600">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Team</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {employees.map((emp: any) => (
              <tr
                key={emp._id}
                className="border-t hover:bg-zinc-50 transition"
              >
                <td className="p-4 font-medium text-zinc-800">
                  {emp.fullName}
                </td>

                <td className="p-4 text-zinc-600">
                  {emp.email}
                </td>

                <td className="p-4">
                  <span className="px-2 py-1 text-xs rounded-md bg-blue-50 text-blue-600 capitalize">
                    {emp.role}
                  </span>
                </td>

                <td className="p-4 text-zinc-600">
                  {emp.teamId?.name || "-"}
                </td>

                <td className="p-4">
                  {emp.role === "admin" ? (
                    <span className="text-gray-400 text-sm">
                      Protected
                    </span>
                  ) : (
                    <form
                      action={`/api/admin/delete-employee?id=${emp._id}`}
                      method="POST"
                    >
                      <button className="text-red-600 hover:underline text-sm">
                        Delete
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}

            {employees.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="p-8 text-center text-gray-500"
                >
                  No employees added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}