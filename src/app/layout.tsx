import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap"
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://tokentrim-tawny.vercel.app"
  ),
  title: "TokenTrim — Cut your LLM bill before your next invoice hits",
  description:
    "Free deterministic LLM cost optimizer for Meterline. Compare 6 providers, prompt caching, batch pricing, and hybrid routing with zero double-counting.",
  openGraph: {
    title: "TokenTrim — LLM Cost Optimizer",
    description:
      "Audit multi-line LLM workloads and uncover safe model downgrades, caching, batch, and routing savings in under 60 seconds.",
    type: "website"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
