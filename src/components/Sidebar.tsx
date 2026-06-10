import Link from "next/link"
import { auth, signOut } from "@/lib/auth"

const baseLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/bookings", label: "Bookings" },
  { href: "/dashboard/clients", label: "Clients" },
  { href: "/dashboard/services", label: "Services" },
]

const adminLinks = [
  { href: "/dashboard/availability", label: "Availability" },
  { href: "/dashboard/staff", label: "Staff" },
]

export default async function Sidebar() {
  const session = await auth()
  const role = session?.user?.role
  const links = role === "admin" ? [...baseLinks, ...adminLinks] : baseLinks

  return (
    <aside className="flex w-56 flex-col bg-white border-r border-gray-200">
      <div className="flex items-center h-14 px-5 border-b border-gray-200 font-semibold text-sm">
        Service Booking
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="block px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900"
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="p-3 border-t border-gray-200 space-y-1">
        <div className="px-3 py-1.5 text-xs text-gray-400">
          {session?.user?.name}
          <span className="ml-1.5 lowercase text-gray-300">
            ({role})
          </span>
        </div>
        <form
          action={async () => {
            "use server"
            await signOut()
          }}
        >
          <button
            type="submit"
            className="w-full px-3 py-2 text-left text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 rounded-lg"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  )
}
