import { PrismaClient } from "@prisma/client"
import { hash } from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  const password = await hash("admin123", 12)

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Admin",
      password,
      role: "admin",
    },
  })

  const staff = await prisma.user.upsert({
    where: { email: "staff@example.com" },
    update: {},
    create: {
      email: "staff@example.com",
      name: "Staff User",
      password,
      role: "staff",
    },
  })

  console.log("Admin: admin@example.com / admin123")
  console.log("Staff: staff@example.com / admin123")

  const existing = await prisma.service.count()
  if (existing === 0) {
    await prisma.service.createMany({
      data: [
        { name: "Standard Consultation", duration: 30, price: 50, color: "#3b82f6" },
        { name: "Extended Consultation", duration: 60, price: 90, color: "#8b5cf6" },
        { name: "Follow-up Visit", duration: 20, price: 30, color: "#10b981" },
      ],
    })
    console.log("Seeded 3 default services")
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
