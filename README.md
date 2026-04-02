# 🍳 Meal Planner

Essensplanung mit Thermomix-Support.

## Features

- 📅 Wochenplanung (Mo-So)
- 📖 Rezept-Verwaltung mit Thermomix-Infos
- 🔍 Suche nach Rezepten
- ❤️ Favoriten
- 🛒 Automatische Einkaufsliste
- 🤖 Auto-Generierung von Wochenplänen

## Tech Stack

- **Backend:** Hono + better-sqlite3 + Drizzle ORM (Node.js/TypeScript)
- **Frontend:** TanStack Start + React 19 + Tailwind CSS v4

## Starten

```bash
# Backend
cd backend && npm install && npm run dev  # Port 8001

# Frontend (anderes Terminal)
cd frontend && npm install && npm run dev  # Port 3000
```

## API

| Methode | Pfad | Beschreibung |
|---------|------|-------------|
| GET | `/recipes` | Rezepte listen/suchen |
| POST | `/recipes` | Rezept erstellen |
| GET | `/recipes/:id` | Rezept mit Zutaten |
| PATCH | `/recipes/:id/favorite` | Favorit toggeln |
| GET | `/mealplan` | Wochenplan anzeigen |
| POST | `/mealplan/generate` | Woche auto-planen |
| GET | `/shopping` | Einkaufsliste |
| POST | `/shopping/generate` | Aus Plan generieren |
