import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BizAgent AI — AI customer support, live on your site in minutes",
  description:
    "An AI customer support agent trained on your business data. Answers questions 24/7, escalates to a human when it should.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-body antialiased">{children}</body>
    </html>
  );
}
