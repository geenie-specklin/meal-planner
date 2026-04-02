import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "🍳 Meal Planner",
  description: "Essensplanung mit Thermomix-Support",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de" className="dark">
      <body className={`${inter.className} bg-gray-950 text-gray-100 min-h-screen`}>
        <Providers>
          <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur sticky top-0 z-50">
            <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
              <a href="/" className="text-2xl font-bold flex items-center gap-2">
                🍳{" "}
                <span className="bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
                  Meal Planner
                </span>
              </a>
              <nav className="flex gap-6">
                <a href="/" className="text-gray-300 hover:text-white transition">
                  📅 Woche
                </a>
                <a
                  href="/recipes"
                  className="text-gray-300 hover:text-white transition"
                >
                  📖 Rezepte
                </a>
                <a
                  href="/shopping"
                  className="text-gray-300 hover:text-white transition"
                >
                  🛒 Einkauf
                </a>
              </nav>
            </div>
          </header>
          <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
