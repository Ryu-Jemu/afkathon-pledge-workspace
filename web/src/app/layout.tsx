import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "공약 문서 구조화·비교 워크스페이스",
  description:
    "공약 원문을 규칙 기반으로 점수화하고 체감도·민감도 사분면으로 분류해 실무 비교 시간을 줄이는 생산성 대시보드",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
