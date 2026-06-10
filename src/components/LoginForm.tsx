"use client"

import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function LoginForm() {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState("")
  const [pending, setPending] = useState(false)
  const router = useRouter()

  function validate(formData: FormData): Record<string, string> {
    const errors: Record<string, string> = {}
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    if (!email) errors.email = "Email address is required"
    if (!password) errors.password = "Password is required"

    return errors
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setServerError("")

    const formData = new FormData(e.currentTarget)
    const errors = validate(formData)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    const email = formData.get("email") as string
    const password = formData.get("password") as string

    setPending(true)
    const result = await signIn("credentials", { email, password, redirect: false })
    setPending(false)

    if (result?.error) {
      setServerError("The email or password you entered is incorrect")
      return
    }

    router.push("/dashboard")
    router.refresh()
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

      {field("email", "Email", (
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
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
          autoComplete="current-password"
          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            fieldErrors.password ? "border-red-400 bg-red-50" : "border-gray-300"
          }`}
        />
      ))}

      <button
        type="submit"
        disabled={pending}
        className="w-full py-2 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  )
}
