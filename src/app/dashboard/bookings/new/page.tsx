import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import BookingForm from "@/components/BookingForm"

export default async function NewBookingPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const [clients, services] = await Promise.all([
    prisma.client.findMany({ orderBy: { name: "asc" } }),
    prisma.service.findMany({ orderBy: { name: "asc" } }),
  ])

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold mb-6">New booking</h1>
      <BookingForm clients={clients} services={services} />
    </div>
  )
}
