"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "./prisma"
import { auth } from "./auth"
import { hash } from "bcryptjs"
import { Prisma } from "@prisma/client"

function isAdmin(role: string | undefined) {
  return role === "admin"
}

function handlePrismaError(err: unknown): never {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      const target = (err.meta?.target as string[])?.join(", ")
      throw new Error(`A record with this ${target} already exists`)
    }
    if (err.code === "P2025") {
      throw new Error("The record you're trying to modify no longer exists")
    }
    if (err.code === "P2003") {
      throw new Error("Cannot delete this record because other records depend on it")
    }
  }
  throw err
}

function run<T>(fn: () => Promise<T>): Promise<T> {
  return fn().catch(handlePrismaError)
}

// ── Bookings ──

export async function createBooking(data: {
  clientId: string
  serviceId: string
  startTime: string
  notes?: string
}) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const service = await prisma.service.findUnique({
    where: { id: data.serviceId },
  })
  if (!service) throw new Error("Service not found")

  const startTime = new Date(data.startTime)
  const endTime = new Date(startTime.getTime() + service.duration * 60000)

  await prisma.$transaction(async (tx) => {
    const overlapping = await tx.booking.findFirst({
      where: {
        status: { not: "cancelled" },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    })

    if (overlapping) {
      throw new Error("This time slot is already booked")
    }

    await tx.booking.create({
      data: {
        startTime,
        endTime,
        notes: data.notes,
        clientId: data.clientId,
        serviceId: data.serviceId,
        userId: session.user.id,
      },
    })
  })

  revalidatePath("/dashboard/bookings")
}

export async function updateBooking(
  id: string,
  data: {
    clientId: string
    serviceId: string
    startTime: string
    notes?: string
  }
) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const service = await prisma.service.findUnique({
    where: { id: data.serviceId },
  })
  if (!service) throw new Error("Service not found")

  const startTime = new Date(data.startTime)
  const endTime = new Date(startTime.getTime() + service.duration * 60000)

  await prisma.$transaction(async (tx) => {
    const overlapping = await tx.booking.findFirst({
      where: {
        id: { not: id },
        status: { not: "cancelled" },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    })

    if (overlapping) {
      throw new Error("This time slot is already booked")
    }

    await tx.booking.update({
      where: { id },
      data: {
        startTime,
        endTime,
        notes: data.notes,
        clientId: data.clientId,
        serviceId: data.serviceId,
      },
    })
  })

  revalidatePath("/dashboard/bookings")
}

export async function updateBookingStatus(id: string, status: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  await prisma.booking.update({
    where: { id },
    data: { status },
  })

  revalidatePath("/dashboard/bookings")
}

// ── Clients ──

export async function createClient(data: {
  name: string
  email?: string
  phone?: string
  notes?: string
}) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  await prisma.client.create({ data })

  revalidatePath("/dashboard/clients")
}

export async function updateClient(
  id: string,
  data: {
    name: string
    email?: string
    phone?: string
    notes?: string
  }
) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  await prisma.client.update({ where: { id }, data })

  revalidatePath("/dashboard/clients")
}

export async function deleteClient(id: string) {
  const session = await auth()
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    throw new Error("Only admins can delete clients")
  }

  await run(() => prisma.client.delete({ where: { id } }))

  revalidatePath("/dashboard/clients")
}

// ── Services ──

export async function createService(data: {
  name: string
  duration: number
  price?: number
  color?: string
}) {
  const session = await auth()
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    throw new Error("Only admins can manage services")
  }

  await prisma.service.create({ data })

  revalidatePath("/dashboard/services")
}

export async function updateService(
  id: string,
  data: {
    name: string
    duration: number
    price?: number
    color?: string
  }
) {
  const session = await auth()
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    throw new Error("Only admins can manage services")
  }

  await prisma.service.update({ where: { id }, data })

  revalidatePath("/dashboard/services")
}

export async function deleteService(id: string) {
  const session = await auth()
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    throw new Error("Only admins can manage services")
  }

  await run(() => prisma.service.delete({ where: { id } }))

  revalidatePath("/dashboard/services")
}

// ── Staff ──

export async function createStaff(data: {
  email: string
  name: string
  password: string
}) {
  const session = await auth()
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    throw new Error("Only admins can manage staff")
  }

  const password = await hash(data.password, 12)

  await run(() =>
    prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        password,
        role: "staff",
      },
    }),
  )

  revalidatePath("/dashboard/staff")
}

export async function deleteStaff(id: string) {
  const session = await auth()
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    throw new Error("Only admins can manage staff")
  }
  if (id === session.user.id) {
    throw new Error("You cannot delete your own account")
  }

  await run(() => prisma.user.delete({ where: { id } }))

  revalidatePath("/dashboard/staff")
}

// ── Admin ──

export async function createAdmin(data: {
  email: string
  name: string
  password: string
}) {
  const password = await hash(data.password, 12)

  await run(() =>
    prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        password,
        role: "admin",
      },
    }),
  )
}
