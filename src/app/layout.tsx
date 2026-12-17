import type { Metadata, Viewport } from "next";
import { Inter, Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap" });
const jbmono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jbmono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://wasadigital.vercel.app"),
  title: {
    default: "WASA Digital — Smart Water. Smarter Cities. | Water & Sanitation Agency, Lahore",
    template: "%s · WASA Digital",
  },
  description:
    "WASA Digital is the integrated digital platform of the Water & Sanitation Agency, Lahore — complaints, billing, tanker dispatch, water quality and GIS-based network operations on one civic operating system.",
  openGraph: {
    title: "WASA Digital — Smart Water. Smarter Cities.",
    description: "One platform for Lahore's water: complaint cell, billing, tanker dispatch, water quality and GIS network operations.",
    images: ["/img/plant-aerial.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0A2F4E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${archivo.variable} ${jbmono.variable}`}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
