import type { Metadata } from "next";
import { Noto_Sans_KR, Playfair_Display } from "next/font/google";
import "./globals.css";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import PracticeBar from "./components/PracticeBar";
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
  description: "메트로놈·온라인 피아노·코드 찾기와 곡별 연습 노트(구간·템포·녹음)",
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
        {/* Google 태그 (GTM-56DDZT8B) */}
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-56DDZT8B"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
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
        <PracticeBar />
      </body>
    </html>
  );
}
