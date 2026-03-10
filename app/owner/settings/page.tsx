import { connectDB } from "@/lib/db"
import SystemOwner from "@/models/SystemOwner"
import TransferOwnershipForm from "./TransferOwnershipForm"

export default async function SettingsPage() {
  await connectDB()

  const owner = await SystemOwner.findOne()

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">
        Ownership Management
      </h1>

      <div className="bg-white border rounded-md p-6">
        <h2 className="text-lg font-medium mb-4">
          Current Owner
        </h2>

        <div>
          <div className="font-medium">{owner?.fullName}</div>
          <div className="text-sm text-zinc-500">
            {owner?.email}
          </div>
        </div>
      </div>

      <TransferOwnershipForm />
    </div>
  )
}