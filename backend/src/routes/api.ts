import { Hono } from "hono";
import { cors } from "hono/cors";
import { db, recipes, ingredients, mealPlan, shoppingList } from "../db/schema";
import { eq, and, like, or, sql, between } from "drizzle-orm";

const api = new Hono();
api.use("/*", cors({ origin: "*" }));

// ==================== RECIPES ====================

// List/Search recipes
api.get("/recipes", (c) => {
  const q = c.req.query("q");
  const category = c.req.query("category");
  const tag = c.req.query("tag");
  const favorite = c.req.query("favorite");
  const maxTime = c.req.query("maxTime");

  let query = db.select().from(recipes);

  const conditions = [];
  if (q) {
    const search = `%${q}%`;
    conditions.push(or(like(recipes.title, search), like(recipes.description, search), like(recipes.tags, search)));
  }
  if (category) conditions.push(eq(recipes.category, category));
  if (tag) conditions.push(like(recipes.tags, `%${tag}%`));
  if (favorite === "1") conditions.push(eq(recipes.isFavorite, 1));
  if (maxTime) conditions.push(sql`(${recipes.prepTime} + ${recipes.cookTime}) <= ${parseInt(maxTime)}`);

  if (conditions.length > 0) {
    // @ts-ignore
    query = query.where(and(...conditions));
  }

  const results = query.orderBy(recipes.title).limit(50).all();

  return c.json(results);
});

// Get recipe with ingredients
api.get("/recipes/:id", (c) => {
  const id = parseInt(c.req.param("id"));
  const recipe = db.select().from(recipes).where(eq(recipes.id, id)).get();
  if (!recipe) return c.json({ error: "Not found" }, 404);

  const ings = db.select().from(ingredients).where(eq(ingredients.recipeId, id)).orderBy(ingredients.order).all();
  return c.json({ ...recipe, ingredients: ings });
});

// Create recipe with ingredients
api.post("/recipes", async (c) => {
  const body = await c.req.json();
  if (!body.title?.trim()) return c.json({ error: "Title required" }, 400);

  const result = db.insert(recipes).values({
    title: body.title,
    description: body.description ?? null,
    instructions: body.instructions ?? null,
    prepTime: body.prepTime ?? null,
    cookTime: body.cookTime ?? null,
    servings: body.servings ?? 2,
    category: body.category ?? null,
    tags: body.tags ?? null,
    imageUrl: body.imageUrl ?? null,
    source: body.source ?? "eigen",
    sourceId: body.sourceId ?? null,
    thermomixSpeed: body.thermomixSpeed ?? null,
    thermomixTemp: body.thermomixTemp ?? null,
    thermomixTime: body.thermomixTime ?? null,
  }).run();

  const recipeId = Number(result.lastInsertRowid);

  // Add ingredients
  if (body.ingredients?.length) {
    const stmt = db.insert(ingredients);
    for (const ing of body.ingredients) {
      stmt.values({
        recipeId,
        name: ing.name,
        amount: ing.amount ?? null,
        unit: ing.unit ?? null,
        order: ing.order ?? 0,
      }).run();
    }
  }

  const recipe = db.select().from(recipes).where(eq(recipes.id, recipeId)).get();
  return c.json(recipe, 201);
});

// Toggle favorite
api.patch("/recipes/:id/favorite", (c) => {
  const id = parseInt(c.req.param("id"));
  const recipe = db.select().from(recipes).where(eq(recipes.id, id)).get();
  if (!recipe) return c.json({ error: "Not found" }, 404);

  const newFav = recipe.isFavorite ? 0 : 1;
  db.update(recipes).set({ isFavorite: newFav }).where(eq(recipes.id, id)).run();
  return c.json({ ...recipe, isFavorite: newFav });
});

// Delete recipe
api.delete("/recipes/:id", (c) => {
  const id = parseInt(c.req.param("id"));
  db.delete(ingredients).where(eq(ingredients.recipeId, id)).run();
  db.delete(recipes).where(eq(recipes.id, id)).run();
  return c.body(null, 204);
});

// ==================== MEAL PLAN ====================

// Get meal plan for date range
api.get("/mealplan", (c) => {
  const from = c.req.query("from") || new Date().toISOString().split("T")[0];
  const to = c.req.query("to") || new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];

  const plans = db
    .select({
      id: mealPlan.id,
      date: mealPlan.date,
      mealType: mealPlan.mealType,
      recipeId: mealPlan.recipeId,
      customMeal: mealPlan.customMeal,
      servings: mealPlan.servings,
      notes: mealPlan.notes,
      recipeTitle: recipes.title,
      recipeTime: sql<number>`${recipes.prepTime} + ${recipes.cookTime}`,
    })
    .from(mealPlan)
    .leftJoin(recipes, eq(mealPlan.recipeId, recipes.id))
    .where(between(mealPlan.date, from, to))
    .orderBy(mealPlan.date)
    .all();

  return c.json(plans);
});

// Add to meal plan
api.post("/mealplan", async (c) => {
  const body = await c.req.json();
  if (!body.date) return c.json({ error: "Date required" }, 400);

  const result = db.insert(mealPlan).values({
    date: body.date,
    mealType: body.mealType || "mittagessen",
    recipeId: body.recipeId ?? null,
    customMeal: body.customMeal ?? null,
    servings: body.servings ?? 2,
    notes: body.notes ?? null,
  }).run();

  return c.json(db.select().from(mealPlan).where(eq(mealPlan.id, Number(result.lastInsertRowid))).get(), 201);
});

// Clear meal plan
api.delete("/mealplan/:id", (c) => {
  const id = parseInt(c.req.param("id"));
  db.delete(mealPlan).where(eq(mealPlan.id, id)).run();
  return c.body(null, 204);
});

// Auto-generate week plan
api.post("/mealplan/generate", (c) => {
  const allRecipes = db.select().from(recipes).all();
  if (allRecipes.length === 0) return c.json({ error: "No recipes available" }, 400);

  const today = new Date();
  const plans = [];

  for (let i = 0; i < 5; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split("T")[0];

    // Pick a random recipe
    const recipe = allRecipes[Math.floor(Math.random() * allRecipes.length)];

    const result = db.insert(mealPlan).values({
      date: dateStr,
      mealType: "mittagessen",
      recipeId: recipe.id,
      servings: 2,
    }).run();

    plans.push({
      date: dateStr,
      recipe: recipe.title,
      time: (recipe.prepTime || 0) + (recipe.cookTime || 0),
    });
  }

  return c.json({ message: "Wochenplan generiert!", plans });
});

// ==================== SHOPPING LIST ====================

api.get("/shopping", (c) => {
  const items = db.select().from(shoppingList).orderBy(shoppingList.name).all();
  return c.json(items);
});

api.post("/shopping", async (c) => {
  const body = await c.req.json();
  const result = db.insert(shoppingList).values({
    name: body.name,
    amount: body.amount ?? null,
    unit: body.unit ?? null,
    recipeId: body.recipeId ?? null,
  }).run();
  return c.json(db.select().from(shoppingList).where(eq(shoppingList.id, Number(result.lastInsertRowid))).get(), 201);
});

api.patch("/shopping/:id/check", (c) => {
  const id = parseInt(c.req.param("id"));
  const item = db.select().from(shoppingList).where(eq(shoppingList.id, id)).get();
  if (!item) return c.json({ error: "Not found" }, 404);
  db.update(shoppingList).set({ checked: item.checked ? 0 : 1 }).where(eq(shoppingList.id, id)).run();
  return c.json({ ...item, checked: item.checked ? 0 : 1 });
});

api.delete("/shopping/:id", (c) => {
  const id = parseInt(c.req.param("id"));
  db.delete(shoppingList).where(eq(shoppingList.id, id)).run();
  return c.body(null, 204);
});

// Generate shopping list from meal plan
api.post("/shopping/generate", (c) => {
  const from = c.req.query("from") || new Date().toISOString().split("T")[0];
  const to = c.req.query("to") || new Date(Date.now() + 5 * 86400000).toISOString().split("T")[0];

  const plans = db.select().from(mealPlan).where(between(mealPlan.date, from, to)).all();

  // Aggregate ingredients
  const aggregated: Record<string, { amount: number; unit: string }> = {};

  for (const plan of plans) {
    if (!plan.recipeId) continue;
    const ings = db.select().from(ingredients).where(eq(ingredients.recipeId, plan.recipeId)).all();
    for (const ing of ings) {
      const key = `${ing.name.toLowerCase()}_${ing.unit || ""}`;
      if (aggregated[key]) {
        aggregated[key].amount += ing.amount || 0;
      } else {
        aggregated[key] = { amount: ing.amount || 0, unit: ing.unit || "" };
      }
    }
  }

  // Add to shopping list
  for (const [key, val] of Object.entries(aggregated)) {
    const name = key.split("_")[0];
    db.insert(shoppingList).values({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      amount: val.amount || null,
      unit: val.unit,
    }).run();
  }

  const items = db.select().from(shoppingList).orderBy(shoppingList.name).all();
  return c.json({ message: "Einkaufsliste generiert!", items });
});

// Clear checked items
api.delete("/shopping/clear-checked", (c) => {
  db.delete(shoppingList).where(eq(shoppingList.checked, 1)).run();
  return c.body(null, 204);
});

export default api;
