import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MiMo Threat Intel - AI Security Analysis",
  description: "AI-powered real-time security threat analysis platform powered by Xiaomi MiMo v2.5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
