import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import ServiceForm from "@/components/ServiceForm"

export default async function NewServicePage() {
  const session = await auth()
  if (!session) redirect("/login")

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold mb-6">New service</h1>
      <ServiceForm />
    </div>
  )
}
