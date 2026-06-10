import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import BookingForm from "@/components/BookingForm"

export default async function EditBookingPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await auth()
  if (!session) redirect("/login")

  const [booking, clients, services] = await Promise.all([
    prisma.booking.findUnique({
      where: { id },
      include: { client: true, service: true },
    }),
    prisma.client.findMany({ orderBy: { name: "asc" } }),
    prisma.service.findMany({ orderBy: { name: "asc" } }),
  ])

  if (!booking) notFound()

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold mb-6">Edit booking</h1>
      <BookingForm
        clients={clients}
        services={services}
        initialData={booking}
      />
    </div>
  )
}
