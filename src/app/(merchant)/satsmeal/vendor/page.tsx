"use client"

import { useState, type FormEvent } from "react"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { StatusBadge } from "@/components/shared/status-badge"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { redeemDemoMeal } from "@/data/mock/demo-workflow-logic"
import { demoMealCampaign } from "@/data/mock/fixtures"

type Verification = "idle" | "valid" | "redeemed" | "invalid" | "expired" | "replayed" | "wrong_vendor"

export default function SatsMealVendorPage() {
  const { state, update } = useDemoWorkflow()
  const [code, setCode] = useState("")
  const [wrongVendor, setWrongVendor] = useState(false)
  const [result, setResult] = useState<Verification>("idle")
  const verify = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (code.trim().toUpperCase() !== "DEMO-MEAL") setResult("invalid")
    else if (wrongVendor) setResult("wrong_vendor")
    else if (state.mealRedeemed) setResult("replayed")
    else if (state.mealClaimExpired) setResult("expired")
    else if (!state.mealClaimed) setResult("invalid")
    else setResult("valid")
  }
  const confirm = () => {
    const transition = redeemDemoMeal(state)
    update(transition.state)
    setResult(transition.result === "redeemed" ? "redeemed" : transition.result === "already_redeemed" ? "replayed" : "invalid")
  }
  const badge = result === "valid" || result === "redeemed" ? "verified" : result === "expired" || result === "replayed" ? "rejected" : result === "idle" ? "unknown" : "failed"
  return <PageContainer className="pb-10 pt-8 lg:pt-12"><SectionHeading eyebrow="SatsMeal vendor" title="Verify meal handover" description="Verify first and confirm only when the sponsored meal is handed over." /><div className="mt-5 max-w-3xl"><DemoNotice>Manual demo reference only. No QR token, vendor identity, or backend verification is used.</DemoNotice></div><section className="mt-6 max-w-2xl rounded-xl border border-border bg-card p-5"><h2 className="font-semibold">{demoMealCampaign.mealName}</h2><p className="mt-1 text-sm text-muted-foreground">{demoMealCampaign.vendorName}</p><p className="mt-4 text-sm">Sample voucher state: {state.mealRedeemed ? "redeemed" : state.mealClaimExpired ? "expired" : state.mealClaimed ? "claimed" : "not claimed"}</p><form className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]" onSubmit={verify}><label className="grid gap-1.5 text-sm font-medium" htmlFor="meal-code">Manual demo code<input autoComplete="off" className="h-11 rounded-lg border border-input bg-background px-3 font-normal" id="meal-code" onChange={(event) => setCode(event.target.value)} placeholder="DEMO-MEAL" value={code} /></label><Button className="mt-auto min-h-11" type="submit">Verify voucher</Button></form><label className="mt-3 flex min-h-10 items-center gap-2 text-sm"><input checked={wrongVendor} onChange={(event) => setWrongVendor(event.target.checked)} type="checkbox" />Simulate wrong vendor</label><p className="mt-3 text-xs text-muted-foreground">Camera access is not requested because QR scanning is not implemented; manual entry is the accessible fallback.</p><div aria-live="polite" className="mt-4"><StatusBadge status={badge} label={result === "valid" ? "Valid · simulated" : result === "redeemed" ? "Redeemed · simulated" : result === "idle" ? "Not checked" : result === "wrong_vendor" ? "Wrong vendor · simulated" : result === "replayed" ? "Already redeemed · replay rejected" : `${result} · simulated`} /></div>{result === "valid" && <AlertDialog><AlertDialogTrigger render={<Button className="mt-4 min-h-11 w-full">Confirm handover</Button>} /><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Confirm meal handover?</AlertDialogTitle><AlertDialogDescription>This mock action changes the local demo status only. It does not attest a real meal delivery.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={confirm}>Confirm demo handover</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>}</section></PageContainer>
}
