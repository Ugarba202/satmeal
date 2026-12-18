import { notFound } from "next/navigation"

import { CheckoutContent } from "@/components/student/checkout-content"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"

export function generateStaticParams() {
  return [{ purchaseId: "demo-purchase" }]
}

export default async function CheckoutPage({ params }: { params: Promise<{ purchaseId: string }> }) {
  const { purchaseId } = await params
  if (purchaseId !== "demo-purchase") notFound()
  return <PageContainer className="pb-28 pt-8 lg:pb-12 lg:pt-12"><SectionHeading eyebrow="Demo checkout" title="Review before you continue" description="A connected service would create a merchant invoice after confirming eligibility and offer budget." /><CheckoutContent /></PageContainer>
}
