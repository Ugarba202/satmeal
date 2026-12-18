import { PublicShell } from "@/components/layouts/public-shell"

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return <PublicShell>{children}</PublicShell>
}
