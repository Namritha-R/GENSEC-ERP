import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ShieldCheck } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      
      {/* Navbar */}
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 font-bold text-xl">
            <ShieldCheck className="w-6 h-6 text-primary" />
            GENSEC
          </div>

          <div className="flex gap-4">
            <Link href="/sign-in">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/sign-up">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-24 text-center">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
          Multi-Tenant Web Security
          <span className="text-primary"> Incident ERP</span>
        </h1>

        <p className="mt-6 text-muted-foreground max-w-2xl mx-auto text-lg">
          Detect, analyze, respond and audit security incidents across multiple
          organizations with complete compliance tracking and forensic logging.
        </p>

        <div className="mt-10 flex justify-center gap-4">
          <Link href="/demo">
            <Button size="lg">Watch Demo</Button>
          </Link>
          <Link href="/request-access">
            <Button size="lg" variant="outline">
              Request Access
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-muted/40">
        <div className="max-w-7xl mx-auto px-6 py-20 grid md:grid-cols-3 gap-8">
          
          <div className="p-6 bg-background rounded-xl border">
            <h3 className="font-semibold text-lg">Incident Management</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Record, assign severity, update status and manage team responses.
            </p>
          </div>

          <div className="p-6 bg-background rounded-xl border">
            <h3 className="font-semibold text-lg">Finance & Inventory</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Track budget allocation, incident costs and security tool usage.
            </p>
          </div>

          <div className="p-6 bg-background rounded-xl border">
            <h3 className="font-semibold text-lg">Compliance & Audit</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Maintain legal compliance and generate forensic-grade audit logs.
            </p>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} GENSEC ERP. All rights reserved.
      </footer>
    </div>
  )
}