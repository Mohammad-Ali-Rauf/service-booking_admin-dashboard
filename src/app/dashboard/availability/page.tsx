import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import DatePicker from "@/components/DatePicker"

const HOURS = Array.from({ length: 14 }, (_, i) => i + 7)

export default async function AvailabilityPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>
}) {
  const session = await auth()
  if (!session) redirect("/login")

  const params = await searchParams
  const selectedDate = params.date ? new Date(params.date) : new Date()
  const dateStr = selectedDate.toISOString().slice(0, 10)
  const dayStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate())
  const dayEnd = new Date(dayStart.getTime() + 86400000)

  const bookings = await prisma.booking.findMany({
    where: {
      startTime: { gte: dayStart, lt: dayEnd },
      status: { not: "cancelled" },
    },
    include: {
      client: { select: { name: true } },
      service: { select: { name: true, color: true } },
    },
    orderBy: { startTime: "asc" },
  })

  const today = new Date().toISOString().slice(0, 10)

  function isSlotBooked(hour: number) {
    return bookings.find((b) => {
      const bStart = b.startTime.getHours() * 60 + b.startTime.getMinutes()
      const bEnd = b.endTime.getHours() * 60 + b.endTime.getMinutes()
      const slotStart = hour * 60
      const slotEnd = (hour + 1) * 60
      return bStart < slotEnd && bEnd > slotStart
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Availability</h1>
        <DatePicker date={dateStr} />
      </div>

      <p className="text-sm text-gray-500">
        {selectedDate.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        })}
      </p>

      <div className="space-y-1">
        {HOURS.map((hour) => {
          const slot = isSlotBooked(hour)
          const timeLabel = `${hour.toString().padStart(2, "0")}:00`
          const isPast = dateStr < today || (dateStr === today && hour < new Date().getHours())

          return (
            <div
              key={hour}
              className={`flex items-center gap-4 px-4 py-3 rounded-lg border text-sm ${
                slot
                  ? "bg-gray-50 border-gray-200"
                  : isPast
                    ? "bg-gray-50 border-gray-100 text-gray-300"
                    : "bg-white border-gray-200"
              }`}
            >
              <span className={`w-12 font-medium ${isPast && !slot ? "text-gray-300" : "text-gray-600"}`}>
                {timeLabel}
              </span>
              <div className="flex-1">
                {slot ? (
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full inline-block shrink-0"
                      style={{ backgroundColor: slot.service.color }}
                    />
                    <span className="font-medium">{slot.client.name}</span>
                    <span className="text-gray-500">{slot.service.name}</span>
                    <span className="text-xs text-gray-400">
                      {slot.startTime.toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                      {" - "}
                      {slot.endTime.toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                ) : (
                  <span className={`${isPast ? "text-gray-300" : "text-gray-400"}`}>
                    {isPast ? "Past" : "Available"}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="pt-2 text-xs text-gray-400">
        Showing {bookings.length} booking{bookings.length !== 1 ? "s" : ""}
      </div>
    </div>
  )
}
