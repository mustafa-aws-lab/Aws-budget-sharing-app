import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Homefolio | Shared household management",
  description: "Keep shared household expenses and chores organized together.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html data-scroll-behavior="smooth" lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
