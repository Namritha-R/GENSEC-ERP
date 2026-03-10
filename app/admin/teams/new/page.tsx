export default function CreateTeamPage() {
  return (
    <div className="max-w-xl space-y-6">
      <h2 className="text-2xl font-semibold">
        Create Team
      </h2>

      <form
        action="/api/admin/create-team"
        method="POST"
        className="space-y-4 bg-white p-6 rounded-xl border shadow-sm"
      >
        <input
          name="name"
          placeholder="Team Name"
          required
          className="w-full border p-3 rounded"
        />

        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">
          Create Team
        </button>
      </form>
    </div>
  )
}