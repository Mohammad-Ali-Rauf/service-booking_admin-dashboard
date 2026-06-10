"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient, updateClient } from "@/lib/actions"

type ClientData = {
  id: string
  name: string
  email: string | null
  phone: string | null
  notes: string | null
}

export default function ClientForm({
  initialData,
}: {
  initialData?: ClientData
}) {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState("")
  const [pending, setPending] = useState(false)
  const router = useRouter()
  const isEdit = !!initialData

  function validate(formData: FormData): Record<string, string> {
    const errors: Record<string, string> = {}
    const name = formData.get("name") as string
    const email = formData.get("email") as string

    if (!name || !name.trim()) errors.name = "Client name is required"
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Enter a valid email address"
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

    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const phone = formData.get("phone") as string
    const notes = formData.get("notes") as string

    setPending(true)
    try {
      if (isEdit && initialData) {
        await updateClient(initialData.id, { name: name.trim(), email: email || undefined, phone: phone || undefined, notes: notes || undefined })
      } else {
        await createClient({ name: name.trim(), email: email || undefined, phone: phone || undefined, notes: notes || undefined })
      }
      router.push("/dashboard/clients")
      router.refresh()
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong")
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

      {field("name", "Name", (
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={initialData?.name || ""}
          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            fieldErrors.name ? "border-red-400 bg-red-50" : "border-gray-300"
          }`}
        />
      ))}

      {field("email", "Email (optional)", (
        <input
          id="email"
          name="email"
          type="email"
          defaultValue={initialData?.email || ""}
          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            fieldErrors.email ? "border-red-400 bg-red-50" : "border-gray-300"
          }`}
        />
      ))}

      {field("phone", "Phone (optional)", (
        <input
          id="phone"
          name="phone"
          type="tel"
          defaultValue={initialData?.phone || ""}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
        {pending ? (isEdit ? "Saving..." : "Creating...") : isEdit ? "Save changes" : "Create client"}
      </button>
    </form>
  )
}
