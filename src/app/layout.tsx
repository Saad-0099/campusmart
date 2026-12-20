import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  // A page that sets title "Products" becomes "Products | CampusMart"
  title: { default: "CampusMart", template: "%s | CampusMart" },
  description: "Buy and sell on campus: books, electronics, food and services.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-screen flex-col bg-page font-sans text-ink">
        {children}
      </body>
    </html>
  );
}
