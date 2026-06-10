import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import StaffForm from "@/components/StaffForm"

export default async function NewStaffPage() {
  const session = await auth()
  if (!session) redirect("/login")
  if (session.user.role !== "admin") redirect("/dashboard")

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold mb-6">Add staff</h1>
      <StaffForm />
    </div>
  )
}
