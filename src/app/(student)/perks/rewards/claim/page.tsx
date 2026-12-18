import Link from "next/link"

import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { DemoPayoutClaim } from "@/components/student/demo-payout-claim"

export default function RewardClaimPage() {
  return <PageContainer className="pb-28 pt-8 lg:pb-12 lg:pt-12"><SectionHeading eyebrow="Reward payout" title="Claim one reward" description="The MVP payout claim covers one full reward-ledger entry per attempt." /><div className="mt-5 max-w-2xl"><DemoNotice>This is payout UI only. No invoice decoding, payout adapter, or real payment exists.</DemoNotice></div><DemoPayoutClaim /><Link className="mt-5 inline-flex min-h-10 items-center text-sm font-medium text-primary" href="/perks/rewards">Back to rewards</Link></PageContainer>
}
