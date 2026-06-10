import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { deleteClient } from "@/lib/actions"

export default async function ClientsPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const clients = await prisma.client.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { bookings: true } } },
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Clients</h1>
        <Link
          href="/dashboard/clients/new"
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
        >
          New client
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {clients.length === 0 ? (
          <p className="px-5 py-8 text-sm text-gray-500 text-center">
            No clients yet
          </p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-left">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">Bookings</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {clients.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3 font-medium">{c.name}</td>
                  <td className="px-5 py-3 text-gray-500">
                    {c.email || "—"}
                  </td>
                  <td className="px-5 py-3 text-gray-500">
                    {c.phone || "—"}
                  </td>
                  <td className="px-5 py-3">{c._count.bookings}</td>
                  <td className="px-5 py-3 space-x-3">
                    <Link
                      href={`/dashboard/clients/${c.id}/edit`}
                      className="text-xs text-gray-600 hover:text-gray-900 font-medium"
                    >
                      Edit
                    </Link>
                    {session.user.role === "admin" && (
                      <form
                        action={async () => {
                          "use server"
                          await deleteClient(c.id)
                        }}
                        className="inline"
                      >
                        <button
                          type="submit"
                          className="text-xs text-red-600 hover:text-red-800 font-medium"
                        >
                          Delete
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  )
}
