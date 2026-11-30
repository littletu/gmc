import { GtmHead, GtmNoScript } from "./Gtm";
import AnalyticsRoot from "./Analytics";
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NODE_ENV === "production" ? (process.env.NEXT_PUBLIC_SITE_URL || "https://gmc.artisan.tw") : "http://localhost:3000"),
  title: "吳銘峰博士｜給企業家的管理智慧",
  description: "融合東西方管理哲學與現代管理科學，陪伴企業家把經典落實到每一次決策、每一個團隊。",
  appleWebApp: { capable: true, title: "Dr.Wu", statusBarStyle: "black" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0c0c0c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body><GtmNoScript />{children}<AnalyticsRoot /><GtmHead /></body>
    </html>
  );
}
