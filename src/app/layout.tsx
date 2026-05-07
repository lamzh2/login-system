import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '登录系统',
  description: '简单的用户登录系统',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gray-50">{children}</body>
    </html>
  );
}
