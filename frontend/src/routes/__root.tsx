import {
  createRootRoute,
  Outlet,
} from "@tanstack/react-router";
import { HeroUIProvider } from "@heroui/react";

export const Route = createRootRoute({
  component: RootLayout,
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "🍳 Meal Planner" },
    ],
    links: [{ rel: "stylesheet", href: "/src/styles/app.css" }],
  }),
});

function RootLayout() {
  return (
    <HeroUIProvider>
      <div className="min-h-screen bg-gray-950 text-gray-100">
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
        <main className="max-w-5xl mx-auto px-4 py-8">
          <Outlet />
        </main>
      </div>
    </HeroUIProvider>
  );
}
