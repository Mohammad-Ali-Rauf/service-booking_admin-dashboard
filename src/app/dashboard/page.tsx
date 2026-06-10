import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function DashboardPage() {
  const session = await auth()
  if (!session) redirect("/login")

  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const todayEnd = new Date(todayStart.getTime() + 86400000)

  const [todayBookings, totalClients, services, upcomingBookings] =
    await Promise.all([
      prisma.booking.count({
        where: { startTime: { gte: todayStart, lt: todayEnd } },
      }),
      prisma.client.count(),
      prisma.service.count(),
      prisma.booking.findMany({
        where: { startTime: { gte: now }, status: "confirmed" },
        include: { client: true, service: true },
        orderBy: { startTime: "asc" },
        take: 5,
      }),
    ])

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Today&apos;s bookings</p>
          <p className="text-2xl font-semibold mt-1">{todayBookings}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Total clients</p>
          <p className="text-2xl font-semibold mt-1">{totalClients}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Services</p>
          <p className="text-2xl font-semibold mt-1">{services}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="font-medium">Upcoming bookings</h2>
        </div>
        {upcomingBookings.length === 0 ? (
          <p className="px-5 py-8 text-sm text-gray-500 text-center">
            No upcoming bookings
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {upcomingBookings.map((b) => (
              <div key={b.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{b.client.name}</p>
                  <p className="text-xs text-gray-500">{b.service.name}</p>
                </div>
                <div className="text-right text-sm">
                  <p className="font-medium">
                    {b.startTime.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                  <p className="text-xs text-gray-500">
                    {b.startTime.toLocaleTimeString("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
