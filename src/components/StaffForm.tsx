"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createStaff } from "@/lib/actions"

export default function StaffForm() {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState("")
  const [pending, setPending] = useState(false)
  const router = useRouter()

  function validate(formData: FormData): Record<string, string> {
    const errors: Record<string, string> = {}
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    if (!name || !name.trim()) errors.name = "Staff name is required"
    if (!email) {
      errors.email = "Email address is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Enter a valid email address"
    }
    if (!password) {
      errors.password = "Password is required"
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters"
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
    const password = formData.get("password") as string

    setPending(true)
    try {
      await createStaff({ name: name.trim(), email, password })
      router.push("/dashboard/staff")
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
          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            fieldErrors.name ? "border-red-400 bg-red-50" : "border-gray-300"
          }`}
        />
      ))}

      {field("email", "Email", (
        <input
          id="email"
          name="email"
          type="email"
          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            fieldErrors.email ? "border-red-400 bg-red-50" : "border-gray-300"
          }`}
        />
      ))}

      {field("password", "Password", (
        <input
          id="password"
          name="password"
          type="password"
          minLength={6}
          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            fieldErrors.password ? "border-red-400 bg-red-50" : "border-gray-300"
          }`}
        />
      ))}

      <button
        type="submit"
        disabled={pending}
        className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {pending ? "Adding..." : "Add staff member"}
      </button>
    </form>
  )
}
