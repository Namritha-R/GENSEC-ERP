import { connectDB } from "@/lib/db"
import { getCurrentTenant } from "@/lib/getCurrentTenant"
import DepartmentBudget from "@/models/DepartmentBudget"
import Team from "@/models/Team"

export default async function ManagerBudget() {

  await connectDB()
  const tenant = await getCurrentTenant()
  if (!tenant) return null

  const budgets = await DepartmentBudget.find({
    companyId: tenant.companyId,
  })

  const teams = await Team.find({
    companyId: tenant.companyId,
  })

  return (

<div className="space-y-8">

<h1 className="text-2xl font-semibold">
Budget Allocation
</h1>

{/* CREATE BUDGET */}

<div className="bg-white border rounded-xl shadow-sm p-6">

<h3 className="font-medium mb-4">
Create Budget
</h3>

<form
action="/api/admin/create-budget"
method="POST"
className="grid grid-cols-4 gap-4"
>

<select
name="department"
required
className="border p-3 rounded"
>

<option value="">Select Team</option>

{teams.map((team:any)=>(
<option key={team._id} value={team.name}>
{team.name}
</option>
))}

</select>

<select
name="period"
required
className="border p-3 rounded"
>
<option value="weekly">Weekly</option>
<option value="monthly">Monthly</option>
<option value="yearly">Yearly</option>
</select>

<input
type="number"
name="allocated"
placeholder="Budget Amount"
required
className="border p-3 rounded"
/>

<button className="bg-blue-600 text-white rounded px-4 py-2">
Create
</button>

</form>

</div>

{/* EXISTING BUDGETS */}

<div className="bg-white border rounded-xl shadow-sm p-6 space-y-6">

{budgets.map((budget:any)=>(

<form
key={budget._id.toString()}
action="/api/manager/allocate-budget"
method="POST"
className="flex justify-between items-center border-b pb-4"
>

<input
type="hidden"
name="budgetId"
value={budget._id.toString()}
/>

<div>

<div className="font-medium">
{budget.department}
</div>

<div className="text-sm text-gray-500">
Period: {budget.period}
</div>

</div>

<div className="flex items-center gap-3">

<input
type="number"
name="allocated"
defaultValue={budget.allocated}
className="border p-2 rounded w-32"
/>

<button className="bg-blue-600 text-white px-4 py-2 rounded text-sm">
Update
</button>

</div>

</form>

))}

{budgets.length === 0 && (

<div className="text-gray-500 text-center">
No budgets created yet.
</div>

)}

</div>

</div>

  )
}