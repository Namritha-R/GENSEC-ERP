export default function AddRulePage() {
  return (
    <div className="max-w-xl space-y-6">
      <h2 className="text-2xl font-semibold">
        Add Compliance Rule
      </h2>

      <form
        action="/api/admin/create-rule"
        method="POST"
        className="space-y-4 bg-white p-6 rounded-xl border shadow-sm"
      >
        <input
          name="ruleName"
          placeholder="Rule Name"
          required
          className="w-full border p-3 rounded"
        />

        <textarea
          name="description"
          placeholder="Rule Description"
          required
          className="w-full border p-3 rounded"
        />

        <select
          name="type"
          required
          className="w-full border p-3 rounded"
        >
          <option value="">Select Rule Type</option>
          <option value="SLA_BREACH">SLA Breach</option>
          <option value="BUDGET_EXCEEDED">Budget Exceeded</option>
          <option value="NO_RESOLUTION">No Resolution</option>
          <option value="TOOL_MISUSE">Tool Misuse</option>
          <option value="TEAM_CHANGE">Team Change</option>
        </select>

        {/* Optional SLA hours */}
        <input
          type="number"
          name="hours"
          placeholder="SLA Hours (Only for SLA Breach)"
          className="w-full border p-3 rounded"
        />

        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">
          Add Rule
        </button>
      </form>
    </div>
  )
}