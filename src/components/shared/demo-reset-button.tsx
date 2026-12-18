"use client"

import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { Button } from "@/components/ui/button"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"

export function DemoResetButton() {
  const { reset } = useDemoWorkflow()
  return <AlertDialog><AlertDialogTrigger render={<Button className="min-h-10 px-3 text-xs" variant="outline">Reset demo</Button>} /><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Reset this browser demo?</AlertDialogTitle><AlertDialogDescription>Purchase, reward, and SatsMeal sample statuses will return to their starting state in this browser.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Keep demo</AlertDialogCancel><AlertDialogAction onClick={reset}>Reset sample state</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
}
