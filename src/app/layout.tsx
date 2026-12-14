import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import SmoothScroll from "@/components/providers/SmoothScroll";
import CrosshairCursor from "@/components/cursor/CrosshairCursor";
import Hotjar from "@/components/analytics/Hotjar";
import { SITE } from "@/lib/site";
import { SITE_DESCRIPTION, SITE_URL, pageMeta } from "@/lib/seo";
import { ZOOM_SCRIPT } from "@/lib/zoom";

// 폰트는 모두 self-host (학교망·CI에서 Google Fonts 접속 실패 방지)
const jakarta = localFont({
  src: "../fonts/PlusJakartaSans-Variable.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
  display: "swap",
});

const pretendard = localFont({
  src: "../fonts/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
  display: "swap",
});

// canonical·og:url 은 페이지마다 따로 — 여기 두면 모든 하위 페이지가 홈을 가리키게 된다
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE.title} | ${SITE.fullTitle}`, template: `%s | ${SITE.title}` },
  applicationName: SITE.title,
  keywords: [
    "FILLING TO FLOWING",
    "한동대학교 졸업전시",
    "한동대 졸업작품전",
    "콘텐츠융합디자인학부",
    "CCD Degree Show",
    "2026 졸업전시",
    "디자인 졸업전시",
  ],
  authors: [{ name: "한동대학교 콘텐츠융합디자인학부", url: SITE_URL }],
  verification: {
    google: "vsKTv2FbAsZl69IEXscv-9jvhNbo1wk_duKWUWwl7PY",
    other: { "naver-site-verification": "01e04833c6aa09707aad4f9c6bd45be3300cbb9e" },
  },
  ...pageMeta({ description: SITE_DESCRIPTION }),
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${jakarta.variable} ${pretendard.variable}`} suppressHydrationWarning>
      <head>
        {/* 노트북 폭에서 1920 시안 비율로 축소 — 첫 페인트 전에 (lib/zoom.ts). html style 이 서버와 달라져 suppressHydrationWarning */}
        <script dangerouslySetInnerHTML={{ __html: ZOOM_SCRIPT }} />
      </head>
      <body className="min-h-(--svh)">
        <SmoothScroll>{children}</SmoothScroll>
        <CrosshairCursor />
        <Hotjar />
      </body>
    </html>
  );
}
