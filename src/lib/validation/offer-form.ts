import { z } from "zod"

// Keeps price × basis-points within Number.MAX_SAFE_INTEGER for integer math.
export const MAX_SAFE_OFFER_PRICE_SATS = Math.floor(Number.MAX_SAFE_INTEGER / 10_000)

export const offerFormSchema = z.object({
  title: z.string().trim().min(3, "Enter at least 3 characters.").max(80),
  description: z.string().trim().min(10, "Add a short description.").max(500),
  category: z.enum(["Meals", "Printing", "Transport", "Books", "Connectivity", "Retail"]),
  listPriceSats: z.number().int().positive().max(MAX_SAFE_OFFER_PRICE_SATS),
  discountBps: z.number().int().min(0).max(10_000),
  cashbackBps: z.number().int().min(0).max(10_000),
  budgetTotalSats: z.number().int().min(0).safe(),
  minPurchaseSats: z.number().int().min(0).safe(),
  maxCashbackSats: z.number().int().min(0).safe(),
  startsAt: z.string().min(1),
  endsAt: z.string().min(1),
  terms: z.string().trim().min(10).max(1000),
}).superRefine((values, context) => {
  const discount = Math.floor(values.listPriceSats * values.discountBps / 10_000)
  const discountedPrice = values.listPriceSats - discount
  const calculatedCashback = Math.floor(discountedPrice * values.cashbackBps / 10_000)
  const cashback = Math.min(calculatedCashback, values.maxCashbackSats)
  if (discountedPrice <= 0) context.addIssue({ code: "custom", path: ["discountBps"], message: "Discount must leave a positive amount due." })
  if (values.budgetTotalSats < cashback) context.addIssue({ code: "custom", path: ["budgetTotalSats"], message: "Demo campaign budget must cover one advertised reward." })
  if (values.minPurchaseSats > values.listPriceSats) context.addIssue({ code: "custom", path: ["minPurchaseSats"], message: "Minimum purchase cannot exceed the listed price." })
  if (new Date(values.endsAt) <= new Date(values.startsAt)) context.addIssue({ code: "custom", path: ["endsAt"], message: "End date must be after the start date." })
})

export type OfferFormValues = z.infer<typeof offerFormSchema>
