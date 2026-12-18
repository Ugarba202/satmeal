import Link from "next/link"

import { Brand } from "@/components/shared/brand"
import { DemoNotice } from "@/components/shared/demo-notice"

export function AdminShell({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-svh flex-col"><header className="border-b border-border bg-card"><div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between px-page"><Brand href="/admin" /><Link className="min-h-11 inline-flex items-center text-sm text-primary" href="/auth/demo">Exit demo role</Link></div></header><div className="mx-auto mt-4 w-full max-w-7xl px-page"><DemoNotice>Admin interface preview · No administrative privileges or server authorization are implemented.</DemoNotice></div><main className="flex-1">{children}</main></div>
}
