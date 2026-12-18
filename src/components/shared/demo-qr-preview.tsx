"use client"

import { useMemo } from "react"
import { BarcodeFormat, MultiFormatWriter } from "@zxing/library"

/** A decodable visual sample whose payload is a warning, never a voucher token. */
export function DemoQrPreview() {
  const path = useMemo(() => {
    try {
      const matrix = new MultiFormatWriter().encode("SATSPerks DEMO ONLY - NOT REDEEMABLE", BarcodeFormat.QR_CODE, 33, 33, new Map())
      const width = matrix.getWidth()
      const height = matrix.getHeight()
      const cells: string[] = []
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          if (matrix.get(x, y)) cells.push(`M${x} ${y}h1v1h-1z`)
        }
      }
      return cells.join("")
    } catch {
      return ""
    }
  }, [])

  return <figure className="inline-flex flex-col items-center gap-2 rounded-lg border border-border bg-white p-3"><svg aria-label="Demo QR. Its decoded text says not redeemable." className="size-40" role="img" viewBox="0 0 33 33"><rect fill="white" height="33" width="33" /><path d={path} fill="#17231c" /></svg><figcaption className="text-center text-[11px] font-semibold leading-4 text-muted-foreground">DEMO ONLY<br />NOT REDEEMABLE</figcaption></figure>
}
