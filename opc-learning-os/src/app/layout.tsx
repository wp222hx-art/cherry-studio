import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'OPC Learning OS · 一人公司学习操作系统',
  description: 'OPC社区 · AI赋能一人公司学习操作系统'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
