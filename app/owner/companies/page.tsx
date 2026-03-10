import { connectDB } from "@/lib/db"
import Company from "@/models/Company"
import User from "@/models/User"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
export default async function CompaniesPage() {
  await connectDB()
  const companies = await Company.find()
  // Attach employee count to each company
  const enrichedCompanies = await Promise.all(
    companies.map(async (company: any) => {
      const employeeCount = await User.countDocuments({
        companyId: company._id.toString(),
      })
      return {
        ...company.toObject(),
        employeeCount,
      }
    })
  )
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Companies
      </h1>

      {companies.length === 0 ? (
        <p className="text-zinc-400">No companies created yet.</p>
      ) : (
        <div className="grid gap-6">
          {enrichedCompanies.map((company: any) => (
            <Card
              key={company._id}
              className="bg-white shadow-sm "
            >
              <CardContent className="flex justify-between items-center p-6">
                <div>
                  <h3 className="font-semibold">
                    {company.name}
                  </h3>
                  <p className="text-sm text-zinc-500">
                    {company.description}
                  </p>
                  <p className="text-sm text-zinc-500 mt-1">
                    Employees: {company.employeeCount}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <Badge
                    variant={
                      company.status === "active"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {company.status}
                  </Badge>

                  {company.status === "active" ? (
                    <form action={`/api/suspend-company?id=${company._id}`} method="POST">
                      <Button size="sm" variant="outline">
                        Suspend
                      </Button>
                    </form>
                  ) : (
                    <form action={`/api/activate-company?id=${company._id}`} method="POST">
                      <Button size="sm">
                        Activate
                      </Button>
                    </form>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}