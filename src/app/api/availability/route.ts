import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  const dateStr = request.nextUrl.searchParams.get("date")
  if (!dateStr) {
    return Response.json({ error: "date parameter is required" }, { status: 400 })
  }

  const date = new Date(dateStr)
  const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const dayEnd = new Date(dayStart.getTime() + 86400000)

  const bookings = await prisma.booking.findMany({
    where: {
      startTime: { gte: dayStart, lt: dayEnd },
      status: { not: "cancelled" },
    },
    include: {
      client: { select: { name: true } },
      service: { select: { name: true, duration: true, color: true } },
    },
    orderBy: { startTime: "asc" },
  })

  return Response.json({ date: dateStr, bookings })
}
