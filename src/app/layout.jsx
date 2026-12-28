import "./globals.css";

export const metadata = {
  title: "4BACK · 프로젝트",
  description: "에코노베이션 프로젝트 등록과 조회",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
