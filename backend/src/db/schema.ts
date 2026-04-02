import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// Rezepte
export const recipes = sqliteTable("recipes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description"),
  instructions: text("instructions"),
  prepTime: integer("prep_time"),        // Minuten
  cookTime: integer("cook_time"),        // Minuten
  servings: integer("servings").default(2),
  category: text("category"),            // Hauptspeise, Suppe, Salat, etc.
  tags: text("tags"),                    // comma-separated: "schnell, vegetarisch, thermomix"
  imageUrl: text("image_url"),
  source: text("source"),                // "eigen" oder "spoonacular"
  sourceId: text("source_id"),           // Spoonacular ID
  thermomixSpeed: text("thermomix_speed"),   // z.B. "Stufe 5"
  thermomixTemp: text("thermomix_temp"),     // z.B. "100°C"
  thermomixTime: text("thermomix_time"),     // z.B. "10 Min"
  isFavorite: integer("is_favorite").default(0),
  createdAt: text("created_at").default("CURRENT_TIMESTAMP"),
});

// Zutaten
export const ingredients = sqliteTable("ingredients", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  recipeId: integer("recipe_id").notNull(),
  name: text("name").notNull(),
  amount: real("amount"),
  unit: text("unit"),                    // g, ml, Stk, EL, TL, etc.
  order: integer("sort_order").default(0),
});

// Wochenplan
export const mealPlan = sqliteTable("meal_plan", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull(),          // YYYY-MM-DD
  mealType: text("meal_type").notNull(), // "mittagessen"
  recipeId: integer("recipe_id"),
  customMeal: text("custom_meal"),       // Freitext falls kein Rezept
  servings: integer("servings").default(2),
  notes: text("notes"),
});

// Einkaufsliste
export const shoppingList = sqliteTable("shopping_list", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  amount: real("amount"),
  unit: text("unit"),
  checked: integer("checked").default(0),
  recipeId: integer("recipe_id"),
  createdAt: text("created_at").default("CURRENT_TIMESTAMP"),
});

// DB Setup
const sqlite = new Database("meals.db");
sqlite.pragma("journal_mode = WAL");
export const db = drizzle(sqlite);

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS recipes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    instructions TEXT,
    prep_time INTEGER,
    cook_time INTEGER,
    servings INTEGER DEFAULT 2,
    category TEXT,
    tags TEXT,
    image_url TEXT,
    source TEXT DEFAULT 'eigen',
    source_id TEXT,
    thermomix_speed TEXT,
    thermomix_temp TEXT,
    thermomix_time TEXT,
    is_favorite INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS ingredients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recipe_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    amount REAL,
    unit TEXT,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS meal_plan (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    meal_type TEXT NOT NULL,
    recipe_id INTEGER,
    custom_meal TEXT,
    servings INTEGER DEFAULT 2,
    notes TEXT
  );

  CREATE TABLE IF NOT EXISTS shopping_list (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    amount REAL,
    unit TEXT,
    checked INTEGER DEFAULT 0,
    recipe_id INTEGER,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);
