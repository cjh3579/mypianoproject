import type { Metadata } from "next";
import { Noto_Sans_KR, Playfair_Display } from "next/font/google";
import "./globals.css";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import { siteUrl } from "./components/siteLinks";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Pianote — 나만의 피아노 연습 노트",
  description: "취향 맞춤 피아노 곡 아카이브와 연습 일지·통계 트래커",
  alternates: {
    types: {
      "application/rss+xml": [{ url: "/rss.xml", title: "Pianote RSS" }],
    },
  },
  // 네이버 서치어드바이저 소유 확인
  verification: {
    other: {
      "naver-site-verification": "e7a4c24d2795b3c57baf71056eeb281e53f3b46b",
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${notoSansKr.variable} ${playfair.variable} h-full antialiased`}
    >
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4562335731719223"
          crossOrigin="anonymous"
        />
      </head>
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4562335731719223"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
