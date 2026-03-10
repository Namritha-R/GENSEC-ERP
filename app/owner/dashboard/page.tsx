import { connectDB } from "@/lib/db"
import Company from "@/models/Company"
import AccessRequest from "@/models/AccessRequest"
import { Card, CardContent } from "@/components/ui/card"
export default async function OwnerDashboard() {
  await connectDB()
  const companies = await Company.find()
  const requests = await AccessRequest.find({ status: "pending" })
  const active = companies.filter(c => c.status === "active").length
  const suspended = companies.filter(c => c.status === "suspended").length
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Platform Overview
      </h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Companies" value={companies.length} />
        <StatCard title="Active" value={active} />
        <StatCard title="Suspended" value={suspended} />
        <StatCard title="Pending Requests" value={requests.length} />
      </div>
    </div>
  )
}
function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <Card className="bg-white shadow-sm hover:shadow-xl transition">
      <CardContent className="p-6">
        <p className="text-sm text-zinc-400">{title}</p>
        <h2 className="text-3xl font-semibold mt-2">{value}</h2>
      </CardContent>
    </Card>
  )
}