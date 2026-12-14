import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Navbar from "@/components/Navbar";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "Fergana Market AI — Smart Shopping. Better Prices.",
  description: "Compare verified supermarket promotions in Fergana City.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Navbar />
        {children}
        <footer className="mt-16 border-t bg-slate-50 p-6 text-center text-sm text-slate-500">
          Fergana Market AI — Every Market. Every Offer. One Smart Search.
        </footer>
      </body>
    </html>
  );
}