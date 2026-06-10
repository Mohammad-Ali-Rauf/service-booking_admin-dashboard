import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { updateBookingStatus } from "@/lib/actions"

const statusStyles: Record<string, string> = {
  confirmed: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
}

export default async function BookingsPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const bookings = await prisma.booking.findMany({
    include: { client: true, service: true },
    orderBy: { startTime: "desc" },
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Bookings</h1>
        <Link
          href="/dashboard/bookings/new"
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
        >
          New booking
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {bookings.length === 0 ? (
          <p className="px-5 py-8 text-sm text-gray-500 text-center">
            No bookings yet
          </p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-left">
                <th className="px-5 py-3 font-medium">Client</th>
                <th className="px-5 py-3 font-medium">Service</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Time</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-5 py-3">{b.client.name}</td>
                  <td className="px-5 py-3 text-gray-500">{b.service.name}</td>
                  <td className="px-5 py-3">
                    {b.startTime.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-5 py-3">
                    {b.startTime.toLocaleTimeString("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                    {" - "}
                    {b.endTime.toLocaleTimeString("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        statusStyles[b.status] || "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 space-x-3">
                    <Link
                      href={`/dashboard/bookings/${b.id}/edit`}
                      className="text-xs text-gray-600 hover:text-gray-900 font-medium"
                    >
                      Edit
                    </Link>
                    {b.status === "confirmed" && (
                      <form
                        action={async () => {
                          "use server"
                          await updateBookingStatus(b.id, "completed")
                        }}
                        className="inline"
                      >
                        <button
                          type="submit"
                          className="text-xs text-green-600 hover:text-green-800 font-medium"
                        >
                          Complete
                        </button>
                      </form>
                    )}
                    {b.status !== "cancelled" && (
                      <form
                        action={async () => {
                          "use server"
                          await updateBookingStatus(b.id, "cancelled")
                        }}
                        className="inline"
                      >
                        <button
                          type="submit"
                          className="text-xs text-red-600 hover:text-red-800 font-medium"
                        >
                          Cancel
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
