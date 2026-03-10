"use client"

import { useState } from "react"

export default function AddOwnerForm() {
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")

  const handleSubmit = async (e: any) => {
    e.preventDefault()

    const res = await fetch("/api/add-owner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })

    const data = await res.json()

    if (res.ok) {
      setMessage("Owner added successfully")
      setEmail("")
    } else {
      setMessage(data.error || "Error")
    }
  }

  return (
    <div className="bg-white border rounded-md p-6">
      <h2 className="text-lg font-medium mb-4">Add New Owner</h2>

      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          type="email"
          placeholder="Owner email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border rounded px-3 py-2 flex-1"
          required
        />

        <button
          type="submit"
          className="bg-black text-white px-4 py-2 rounded"
        >
          Add
        </button>
      </form>

      {message && (
        <div className="mt-3 text-sm text-zinc-600">
          {message}
        </div>
      )}
    </div>
  )
}