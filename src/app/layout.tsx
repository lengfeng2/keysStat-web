import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "键盘鼠标统计面板",
  description: "实时统计键盘敲击、鼠标点击、移动距离和滚动距离",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {children}
      </body>
    </html>
  );
}
