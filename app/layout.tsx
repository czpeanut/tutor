import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Rajdhani } from "next/font/google";
import { Nav } from "@/components/nav";
import "./globals.css";

const hud = Rajdhani({ weight: ["600", "700"], subsets: ["latin"], variable: "--font-rajdhani", display: "swap" });
const mono = JetBrains_Mono({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "好學家教",
  description: "線上一對一家教平台",
};
export const viewport: Viewport = { themeColor: "#eef3f8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant-TW" className={`${hud.variable} ${mono.variable}`}>
      <head>
        {/* 中文字型分片多，next/font 無法處理，改用 Google Fonts 樣式表 */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <Nav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 lg:py-6">{children}</main>
      </body>
    </html>
  );
}
