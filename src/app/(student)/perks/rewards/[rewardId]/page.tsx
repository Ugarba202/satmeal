import RewardDetailContent from "@/components/student/reward-detail-content"

export function generateStaticParams() {
  return [{ rewardId: "demo-reward" }]
}

export default async function RewardDetailPage({ params }: { params: Promise<{ rewardId: string }> }) {
  const { rewardId } = await params
  return <RewardDetailContent rewardId={rewardId} />
}
