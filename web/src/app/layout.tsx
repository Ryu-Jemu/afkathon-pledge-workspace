import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "공약 돋보기 — 누구나 쉬운 공약 비교·검증 대시보드",
  description:
    "복잡한 공약 원문을 4가지 기준(100점)과 체감도·민감도 4분면으로 구조화해 쉽게 비교하고 근거를 검증하는 데이터 기반 워크스페이스",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600;700&family=Spline+Sans+Mono:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
