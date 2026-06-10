import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import ServiceForm from "@/components/ServiceForm"

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await auth()
  if (!session) redirect("/login")

  const service = await prisma.service.findUnique({ where: { id } })
  if (!service) notFound()

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold mb-6">Edit service</h1>
      <ServiceForm initialData={service} />
    </div>
  )
}
