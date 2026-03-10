"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function RequestAccess() {
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const form = e.currentTarget
    const formData = new FormData(form)

    await fetch("/api/request-access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        companyName: formData.get("companyName"),
        description: formData.get("description"),
        adminName: formData.get("adminName"),
        adminEmail: formData.get("adminEmail"),
      }),
    })
    form.reset()
    setLoading(false)
    alert("Request submitted successfully!")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Request ERP Access</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input name="companyName" placeholder="Company Name" required />
            <Textarea name="description" placeholder="Company Description" />
            <Input name="adminName" placeholder="Admin Name" required />
            <Input name="adminEmail" type="email" placeholder="Admin Email" required />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Submitting..." : "Submit Request"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}