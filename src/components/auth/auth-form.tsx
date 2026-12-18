"use client"

import Link from "next/link"
import { FormEvent, useState } from "react"

import { DemoNotice } from "@/components/shared/demo-notice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function AuthForm({ mode }: { mode: "sign-in" | "register" | "forgot" | "reset" }) {
  const [message, setMessage] = useState("")
  const copy = {
    "sign-in": { title: "Sign in", description: "Continue to your SatsPerks workspace." },
    register: { title: "Create an account", description: "Choose a role after registration in a connected service." },
    forgot: { title: "Reset your password", description: "Password recovery is not connected in this prototype." },
    reset: { title: "Choose a new password", description: "Reset links and password updates are not connected in this prototype." },
  }[mode]

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage("This prototype does not send or save credentials. Use the demo role selector to explore screens.")
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
      <DemoNotice />
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">{copy.title}</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy.description}</p>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        {(mode === "sign-in" || mode === "register") && <div className="space-y-2"><Label htmlFor="email">Email address</Label><Input autoComplete="email" id="email" name="email" required type="email" /></div>}
        {(mode === "sign-in" || mode === "register" || mode === "reset") && <div className="space-y-2"><Label htmlFor="password">{mode === "reset" ? "New password" : "Password"}</Label><Input autoComplete={mode === "sign-in" ? "current-password" : "new-password"} id="password" name="password" required type="password" /></div>}
        {mode === "register" && <div className="space-y-2"><Label htmlFor="role">Intended role</Label><select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" defaultValue="student" id="role" name="role"><option value="student">Student</option><option value="merchant">Merchant</option><option value="sponsor">Sponsor</option></select></div>}
        <Button className="min-h-11 w-full" type="submit">{mode === "forgot" ? "Request reset" : mode === "register" ? "Create account" : mode === "reset" ? "Save new password" : "Sign in"}</Button>
      </form>
      {message && <p aria-live="polite" className="mt-4 rounded-lg bg-muted p-3 text-sm leading-5">{message}</p>}
      <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm">
        {mode === "sign-in" && <Link className="text-primary underline-offset-4 hover:underline" href="/auth/forgot-password">Forgot password?</Link>}
        {mode !== "register" && <Link className="text-primary underline-offset-4 hover:underline" href="/auth/register">Create account</Link>}
        <Link className="text-primary underline-offset-4 hover:underline" href="/auth/demo">Explore demo roles</Link>
      </div>
    </div>
  )
}
