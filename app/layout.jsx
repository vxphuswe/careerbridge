import '../src/client/app.css';

const ICON = "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%228%22 fill=%22%231b2f5b%22/%3E%3Cpath d=%22M6 13l10-5 10 5-10 5z%22 fill=%22%23fff%22/%3E%3Cpath d=%22M10 15.5v4.5c2 2 10 2 12 0v-4.5%22 stroke=%22%23ffb3c8%22 stroke-width=%222%22 fill=%22none%22/%3E%3C/svg%3E";

export const metadata = {
  title: 'CareerBridge — Từ giảng đường đến kỳ thực tập',
  description: 'CareerBridge giúp sinh viên chuẩn bị thực tập: bài test kỹ năng, lộ trình tới ngày nộp hồ sơ, bài học và AI Coach.',
  icons: { icon: ICON }
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#f4f5f8' };

export default function RootLayout({ children }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap&subset=vietnamese" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        <div id="root">{children}</div>
      </body>
    </html>
  );
}
