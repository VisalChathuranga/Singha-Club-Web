import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/i18n/LanguageProvider";

export const metadata: Metadata = {
  title: "Singha Sports Club — Indoor Cricket Booking",
  description:
    "Book indoor cricket sessions 24/7 at Singha Sports Club, Kandy. International equipment, coaching, and three premium tracks.",
  openGraph: {
    title: "Singha Sports Club — Indoor Cricket Booking",
    description:
      "Book indoor cricket sessions 24/7 in Kandy with multiple tracks, coaching and equipment rental.",
    type: "website",
  },
  twitter: { card: "summary" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
