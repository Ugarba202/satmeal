import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SatsPerks | Student Rewards",
    template: "%s | SatsPerks",
  },
  description:
    "Student rewards, campus offers, and Bitcoin cashback. SatsMeal remains part of the SatsPerks experience.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
