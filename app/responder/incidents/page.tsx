"use client"

import { useEffect, useState } from "react"

export default function ResponderIncidents() {

  const [incidents,setIncidents] = useState<any[]>([])
  const [tools,setTools] = useState<any[]>([])

  const load = async () => {

    const res = await fetch("/api/responder/my-incidents")
    const data = await res.json()

    const toolRes = await fetch("/api/inventory/tools")
    const toolData = await toolRes.json()

    setIncidents(data)
    setTools(toolData)
  }

  useEffect(()=>{ load() },[])

  const postAction = async (url:string, body:any) => {

    await fetch(url,{
      method:"POST",
      headers:{ "Content-Type":"application/json"},
      body:JSON.stringify(body)
    })

    load()
  }

  return (

<div className="space-y-8">

<h1 className="text-2xl font-semibold">
Team Incidents
</h1>

<div className="bg-white border rounded-xl shadow-sm overflow-hidden">

<table className="w-full text-sm">

<thead className="bg-gray-50 text-left">
<tr>

<th className="p-4">Title</th>
<th className="p-4">Severity</th>
<th className="p-4">Analyst Notes</th>
<th className="p-4">SLA</th>

<th className="p-4">Select Tool</th>
<th className="p-4">Tools Used</th>

<th className="p-4">Resolution Notes</th>
<th className="p-4">Extra Notes</th>

<th className="p-4">Status</th>
<th className="p-4">Set Status</th>

</tr>
</thead>

<tbody>

{incidents.map((inc)=>{

const isClosed =
inc.status==="resolved" ||
inc.status==="closed_without_resolution"

return(

<tr key={inc._id} className="border-t">

<td className="p-4">{inc.title}</td>

<td className="p-4 capitalize">{inc.severity}</td>

<td className="p-4 text-xs">
{inc.analysisNotes || "No analysis notes"}
</td>

<td className="p-4">
{inc.slaDeadline
? new Date(inc.slaDeadline).toLocaleString()
: "No SLA"}
</td>

{/* SELECT TOOL */}

<td className="p-4">

{!isClosed && (

<>
<select
id={`tool-${inc._id}`}
className="border p-2 rounded text-xs"
>

<option value="">Select Tool</option>

{tools.map((tool:any)=>(
<option key={tool._id} value={tool._id}>
{tool.name}
</option>
))}

</select>

<button
onClick={()=>postAction(
"/api/responder/use-tool",
{
incidentId:inc._id,
toolId:(document.getElementById(
`tool-${inc._id}`
) as HTMLSelectElement).value
}
)}
className="bg-blue-600 text-white px-3 py-1 rounded text-xs mt-2"
>
Use
</button>
</>

)}

</td>

{/* TOOLS USED */}

<td className="p-4 text-xs">

{inc.toolsUsed?.length ? (

inc.toolsUsed.map((t:any, i:number)=>{

const toolName =
tools.find((tool:any)=>tool._id===t)?.name

return <div key={`${t}-${i}`}>{toolName}</div>

})

) : "None"}

</td>

{/* RESOLUTION NOTES */}

<td className="p-4 text-xs">

{inc.resolutionNotes?.length ?

inc.resolutionNotes.map((n:any,i:number)=>(
<div key={i}>• {n.note}</div>
))

:"None"}

</td>

{/* EXTRA NOTE */}

<td className="p-4">

{!isClosed && (

<>
<textarea
id={`note-${inc._id}`}
className="border p-2 rounded text-xs w-full"
placeholder="Add note"
/>

<button
onClick={()=>postAction(
"/api/responder/add-resolution-note",
{
incidentId:inc._id,
note:(document.getElementById(
`note-${inc._id}`
) as HTMLTextAreaElement).value
}
)}
className="bg-blue-600 text-white px-3 py-1 rounded text-xs mt-2"
>
Add
</button>
</>

)}

</td>

{/* STATUS */}

<td className="p-4 capitalize">
{inc.status}
</td>

{/* SET STATUS */}

<td className="p-4">

{!isClosed && (

<>
<select
id={`status-${inc._id}`}
className="border p-2 rounded text-xs"
>
<option value="in_progress">In Progress</option>
<option value="resolved">Resolved</option>
<option value="closed_without_resolution">
Closed Without Resolution
</option>
</select>

<button
onClick={()=>postAction(
"/api/responder/update-incident-status",
{
incidentId:inc._id,
status:(document.getElementById(
`status-${inc._id}`
) as HTMLSelectElement).value
}
)}
className="bg-green-600 text-white px-3 py-1 rounded text-xs mt-2"
>
Update
</button>
</>

)}

</td>

</tr>

)

})}

</tbody>

</table>

</div>

</div>

  )
}