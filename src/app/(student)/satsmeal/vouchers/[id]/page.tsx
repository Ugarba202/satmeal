import { notFound } from "next/navigation"

import { MealVoucherDemo } from "@/components/student/meal-voucher-demo"

export function generateStaticParams() {
  return [{ id: "demo-voucher" }]
}

export default async function MealVoucherPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (id !== "demo-voucher") notFound()
  return <MealVoucherDemo />
}
