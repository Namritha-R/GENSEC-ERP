export default function AddToolPage() {
  return (
    <div className="max-w-xl space-y-6">
      <h2 className="text-2xl font-semibold">
        Add New Tool
      </h2>

      <form
        action="/api/admin/use-tool"
        method="POST"
        className="space-y-4 bg-white p-6 rounded-xl border shadow-sm"
      >
        {/* VERY IMPORTANT */}
        <input type="hidden" name="action" value="create" />

        <input
          name="name"        // must match API
          placeholder="Tool Name"
          required
          className="w-full border p-3 rounded"
        />

        <input
          type="number"
          name="price"       // must match API
          placeholder="Tool Cost"
          required
          className="w-full border p-3 rounded"
        />

        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">
          Add Tool
        </button>
      </form>
    </div>
  )
}