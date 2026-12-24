import type { Metadata, Viewport } from "next";
import { Pixelify_Sans } from "next/font/google";
import { ui } from "@/content";
import "./globals.css";

const pixelify = Pixelify_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-pixelify" });

export const metadata: Metadata = {
  title: ui.pageTitle,
  description: ui.pageDescription,
  // Keeps the page out of search results. It is still public to anyone with the link.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0c1029",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={pixelify.variable}>
      <body>{children}</body>
    </html>
  );
}
