import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ViewportProvider } from "@/lib/viewport";
import "./globals.css";

const techead = localFont({
  src: "../public/fonts/Techead/Techead-Black.woff2",
  variable: "--font-techead",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DERABIA — AI-First Technology Company",
  description:
    "DERABIA builds intelligent software, automation systems, digital platforms and interactive experiences.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#060b16",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={techead.variable}>
      <body>
        <ViewportProvider>{children}</ViewportProvider>
      </body>
    </html>
  );
}
