"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createService, updateService } from "@/lib/actions"

type ServiceData = {
  id: string
  name: string
  duration: number
  price: number | null
  color: string
}

export default function ServiceForm({
  initialData,
}: {
  initialData?: ServiceData
}) {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState("")
  const [pending, setPending] = useState(false)
  const router = useRouter()
  const isEdit = !!initialData

  function validate(formData: FormData): Record<string, string> {
    const errors: Record<string, string> = {}
    const name = formData.get("name") as string
    const duration = formData.get("duration") as string
    const price = formData.get("price") as string

    if (!name || !name.trim()) errors.name = "Service name is required"
    if (!duration || isNaN(Number(duration)) || Number(duration) < 1) {
      errors.duration = "Enter a duration of at least 1 minute"
    }
    if (price && (isNaN(Number(price)) || Number(price) < 0)) {
      errors.price = "Enter a valid price (0 or more)"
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
    const duration = formData.get("duration") as string
    const price = formData.get("price") as string
    const color = formData.get("color") as string

    setPending(true)
    try {
      if (isEdit && initialData) {
        await updateService(initialData.id, { name: name.trim(), duration: Number(duration), price: price ? Number(price) : undefined, color: color || undefined })
      } else {
        await createService({ name: name.trim(), duration: Number(duration), price: price ? Number(price) : undefined, color: color || undefined })
      }
      router.push("/dashboard/services")
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong"
      setServerError(msg)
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

      {field("duration", "Duration (minutes)", (
        <input
          id="duration"
          name="duration"
          type="number"
          min={1}
          step={5}
          defaultValue={initialData?.duration || ""}
          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            fieldErrors.duration ? "border-red-400 bg-red-50" : "border-gray-300"
          }`}
        />
      ))}

      {field("price", "Price (optional)", (
        <input
          id="price"
          name="price"
          type="number"
          min={0}
          step={0.01}
          defaultValue={initialData?.price ?? ""}
          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            fieldErrors.price ? "border-red-400 bg-red-50" : "border-gray-300"
          }`}
        />
      ))}

      {field("color", "Color", (
        <input
          id="color"
          name="color"
          type="color"
          defaultValue={initialData?.color || "#3b82f6"}
          className="w-full h-10 px-1 py-1 border border-gray-300 rounded-lg cursor-pointer"
        />
      ))}

      <button
        type="submit"
        disabled={pending}
        className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {pending ? (isEdit ? "Saving..." : "Creating...") : isEdit ? "Save changes" : "Create service"}
      </button>
    </form>
  )
}
