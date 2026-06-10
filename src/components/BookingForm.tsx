"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createBooking, updateBooking } from "@/lib/actions"

type Client = { id: string; name: string }
type Service = { id: string; name: string; duration: number; price: number | null }
type BookingData = {
  id: string
  clientId: string
  serviceId: string
  startTime: Date
  notes: string | null
}

const friendlyErrors: Record<string, string> = {
  "Unauthorized": "Your session expired. Please sign in again.",
  "Service not found": "This service no longer exists. Please pick another.",
}

export default function BookingForm({
  clients,
  services,
  initialData,
}: {
  clients: Client[]
  services: Service[]
  initialData?: BookingData
}) {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState("")
  const [pending, setPending] = useState(false)
  const router = useRouter()
  const isEdit = !!initialData

  const startDefault = initialData
    ? new Date(
        initialData.startTime.getTime() -
          initialData.startTime.getTimezoneOffset() * 60000,
      )
        .toISOString()
        .slice(0, 16)
    : ""

  function validate(formData: FormData): Record<string, string> {
    const errors: Record<string, string> = {}
    const clientId = formData.get("clientId") as string
    const serviceId = formData.get("serviceId") as string
    const startTime = formData.get("startTime") as string

    if (!clientId) errors.clientId = "Pick a client from the list"
    if (!serviceId) errors.serviceId = "Pick a service from the list"
    if (!startTime) {
      errors.startTime = "Choose a date and time for the booking"
    } else if (new Date(startTime) < new Date()) {
      errors.startTime = "Booking time must be ahead of now"
    }

    return errors
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setServerError("")

    const formData = new FormData(e.currentTarget)
    const errors = validate(formData)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    const clientId = formData.get("clientId") as string
    const serviceId = formData.get("serviceId") as string
    const startTime = formData.get("startTime") as string
    const notes = formData.get("notes") as string

    setPending(true)
    try {
      if (isEdit && initialData) {
        await updateBooking(initialData.id, { clientId, serviceId, startTime, notes })
      } else {
        await createBooking({ clientId, serviceId, startTime, notes })
      }
      router.push("/dashboard/bookings")
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong"
      setServerError(friendlyErrors[msg] || msg)
    } finally {
      setPending(false)
    }
  }

  function field(
    name: string,
    label: string,
    el: React.ReactNode,
  ) {
    const err = fieldErrors[name]
    return (
      <div>
        <label htmlFor={name} className="block text-sm font-medium mb-1">
          {label}
        </label>
        {el}
        {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {serverError && (
        <div className="p-3 rounded-lg text-sm bg-red-50 border border-red-200 text-red-700">
          {serverError}
        </div>
      )}

      {field("clientId", "Client", (
        <select
          id="clientId"
          name="clientId"
          defaultValue={initialData?.clientId || ""}
          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            fieldErrors.clientId ? "border-red-400 bg-red-50" : "border-gray-300"
          }`}
        >
          <option value="">Select a client</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      ))}

      {field("serviceId", "Service", (
        <select
          id="serviceId"
          name="serviceId"
          defaultValue={initialData?.serviceId || ""}
          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            fieldErrors.serviceId ? "border-red-400 bg-red-50" : "border-gray-300"
          }`}
        >
          <option value="">Select a service</option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.duration} min{s.price ? ` - $${s.price}` : ""})
            </option>
          ))}
        </select>
      ))}

      {field("startTime", "Date & time", (
        <input
          id="startTime"
          name="startTime"
          type="datetime-local"
          defaultValue={startDefault}
          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            fieldErrors.startTime ? "border-red-400 bg-red-50" : "border-gray-300"
          }`}
        />
      ))}

      {field("notes", "Notes (optional)", (
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={initialData?.notes || ""}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      ))}

      <button
        type="submit"
        disabled={pending}
        className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {pending ? (isEdit ? "Saving..." : "Creating...") : isEdit ? "Save changes" : "Create booking"}
      </button>
    </form>
  )
}
