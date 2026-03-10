import { connectDB } from "@/lib/db"
import AccessRequest from "@/models/AccessRequest"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default async function RequestsPage() {
  await connectDB()

  const requests = await AccessRequest.find({ status: "pending" })

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Access Requests
      </h1>

      {requests.length === 0 ? (
        <p className="text-sm text-zinc-500">No pending requests.</p>
      ) : (
        <div className="grid gap-6">
          {requests.map((req: any) => (
            <Card
              key={req._id}
              className="bg-white border shadow-sm"
            >
              <CardHeader>
                <CardTitle>{req.companyName}</CardTitle>
              </CardHeader>

              <CardContent className="space-y-3">
                <p className="text-sm text-zinc-400">
                  {req.description}
                </p>

                <p className="text-sm">
                  Admin: {req.adminName} ({req.adminEmail})
                </p>

                <div className="flex gap-3 pt-2">
                  <form action={`/api/approve-request?id=${req._id}`} method="POST">
                    <Button size="sm">Approve</Button>
                  </form>

                  <form action={`/api/reject-request?id=${req._id}`} method="POST">
                    <Button size="sm" variant="destructive">
                      Reject
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}