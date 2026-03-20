import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import SessionWrapper from "@/components/SessionWrapper";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Admin Panel — BUMDesa Sari Guna Amertha",
  description: "Sistem Informasi Keuangan BUMDesa Sari Guna Amertha",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={`${geist.className} bg-gray-50`}>
        <SessionWrapper>
          {children}
        </SessionWrapper>
      </body>
    </html>
  );
}