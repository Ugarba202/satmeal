import type { Metadata } from "next";
import { DemoWorkflowProvider } from "@/data/mock/demo-workflow";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SatsPerks | Student Rewards",
    template: "%s | SatsPerks",
  },
  description:
    "Everyday campus savings, student rewards, and sponsored essentials. SatsMeal remains part of Sponsored Perks.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col"><DemoWorkflowProvider>{children}</DemoWorkflowProvider></body>
    </html>
  );
}
