import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import ClientForm from "@/components/ClientForm"

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await auth()
  if (!session) redirect("/login")

  const client = await prisma.client.findUnique({ where: { id } })
  if (!client) notFound()

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold mb-6">Edit client</h1>
      <ClientForm initialData={client} />
    </div>
  )
}
