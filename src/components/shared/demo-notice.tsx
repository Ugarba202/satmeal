export function DemoNotice({ children = "Demo interface · No live service is connected." }: { children?: React.ReactNode }) {
  return <p className="rounded-lg border border-warning/30 bg-warning-surface px-3 py-2 text-xs leading-5 text-warning">{children}</p>
}
