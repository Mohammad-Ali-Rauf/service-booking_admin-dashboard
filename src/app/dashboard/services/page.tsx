import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { formatCurrency } from "@/lib/format"
import { deleteService } from "@/lib/actions"

export default async function ServicesPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const services = await prisma.service.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { bookings: true } } },
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Services</h1>
        {session.user.role === "admin" && (
          <Link
            href="/dashboard/services/new"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
          >
            New service
          </Link>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {services.length === 0 ? (
          <p className="px-5 py-8 text-sm text-gray-500 text-center">
            No services yet
          </p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-left">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Duration</th>
                <th className="px-5 py-3 font-medium">Price</th>
                <th className="px-5 py-3 font-medium">Bookings</th>
                {session.user.role === "admin" && (
                  <th className="px-5 py-3 font-medium">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {services.map((s) => (
                <tr key={s.id}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full inline-block"
                        style={{ backgroundColor: s.color }}
                      />
                      <span className="font-medium">{s.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-500">
                    {s.duration} min
                  </td>
                  <td className="px-5 py-3">
                    {s.price ? formatCurrency(s.price) : "—"}
                  </td>
                  <td className="px-5 py-3">{s._count.bookings}</td>
                  {session.user.role === "admin" && (
                    <td className="px-5 py-3 space-x-3">
                      <Link
                        href={`/dashboard/services/${s.id}/edit`}
                        className="text-xs text-gray-600 hover:text-gray-900 font-medium"
                      >
                        Edit
                      </Link>
                      <form
                        action={async () => {
                          "use server"
                          await deleteService(s.id)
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
                    </td>
                  )}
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
