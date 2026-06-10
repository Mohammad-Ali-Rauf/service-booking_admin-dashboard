import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import ClientForm from "@/components/ClientForm"

export default async function NewClientPage() {
  const session = await auth()
  if (!session) redirect("/login")

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold mb-6">New client</h1>
      <ClientForm />
    </div>
  )
}
