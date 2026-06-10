"use client"

import { useRouter } from "next/navigation"

export default function DatePicker({ date }: { date: string }) {
  const router = useRouter()

  return (
    <input
      type="date"
      name="date"
      defaultValue={date}
      onChange={(e) => {
        const val = e.target.value
        router.push(`/dashboard/availability?date=${val}`)
      }}
      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  )
}
