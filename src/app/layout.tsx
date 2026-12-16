import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { connection } from "next/server";
import { Toaster } from "@/shared/ui/toaster";
import { ZodJitless } from "@/shared/ui/zod-jitless";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// ADR-029: blocking on purpose. The whole document waits for the request (and its nonce).
export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Mini Wallet",
    template: "%s · Mini Wallet",
  },
  description: "Envía dinero, consulta tu saldo y revisa tus movimientos.",
};

// Browser UI (address bar on mobile) follows the --bg token of each colour scheme.
export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f6f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0f14" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // ADR-029: every page is rendered per request, so Next can put this request's CSP
  // nonce on its scripts. A prerendered shell would carry no nonce and be blocked.
  await connection();
  return (
    // UI in Mexican Spanish (ADR-001).
    <html lang="es-MX" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        {/* The only toaster of the app: mounting a second one would duplicate every toast. */}
        <Toaster />
        {/* Zod without eval: no CSP violation in the browser (ADR-029). */}
        <ZodJitless />
      </body>
    </html>
  );
}
