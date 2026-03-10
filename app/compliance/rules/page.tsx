import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import ComplianceRule from "@/models/ComplianceRule"

export default async function RulesPage() {
  await connectDB()

  const tenant = await getCurrentTenant()

  if (!tenant || tenant.role !== "compliance") return null

  const rules = await ComplianceRule.find({
    companyId: tenant.companyId,
  })

  return (
    <div className="space-y-8">

      <h1 className="text-2xl font-semibold">
        Compliance Rules
      </h1>

      {/* Create Rule */}

      <div className="bg-white p-6 rounded-xl border shadow-sm">

        <form
          action="/api/admin/create-rule"
          method="POST"
          className="grid grid-cols-4 gap-4"
        >

          <input
            name="ruleName"
            placeholder="Rule Name"
            required
            className="border p-3 rounded"
          />

          <select
            name="type"
            required
            className="border p-3 rounded"
          >
            <option value="">Select Type</option>
            <option value="SLA_BREACH">SLA Breach</option>
            <option value="BUDGET_EXCEEDED">Budget Exceeded</option>
            <option value="NO_RESOLUTION">No Resolution</option>
          </select>

          <input
            name="hours"
            placeholder="SLA Hours (if applicable)"
            className="border p-3 rounded"
          />

          <button className="bg-blue-600 text-white rounded px-4">
            Add Rule
          </button>

        </form>

      </div>

      {/* Rules List */}

      <div className="bg-white rounded-xl border shadow-sm">

        {rules.map((rule: any) => (

          <div
            key={rule._id}
            className="flex justify-between items-center p-4 border-t"
          >

            <div>

              {/* Rule Name */}

              <div className="font-medium">
                {rule.name}
              </div>

              {/* Rule Type */}

              <div className="text-xs text-gray-500">
                Type: {rule.type}
              </div>

              {/* SLA Hours if applicable */}

              {rule.config?.hours && (
                <div className="text-xs text-gray-400">
                  SLA: {rule.config.hours} hours
                </div>
              )}

            </div>

            <div className="flex gap-3">

              <form
                action="/api/admin/toggle-rule"
                method="POST"
              >
                <input
                  type="hidden"
                  name="ruleId"
                  value={rule._id.toString()}
                />

                <button className="text-blue-600 text-sm">
                  {rule.isActive ? "Disable" : "Enable"}
                </button>
              </form>

              <form
                action="/api/admin/delete-rule"
                method="POST"
              >
                <input
                  type="hidden"
                  name="ruleId"
                  value={rule._id.toString()}
                />

                <button className="text-red-600 text-sm">
                  Delete
                </button>
              </form>

            </div>

          </div>

        ))}

      </div>

    </div>
  )
}