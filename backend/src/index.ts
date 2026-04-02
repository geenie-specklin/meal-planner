import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import apiRoutes from "./routes/api.js";

const app = new Hono();
app.use("*", logger());
app.use("*", cors({ origin: "*" }));

app.get("/", (c) => c.json({ status: "ok", service: "Meal Planner API" }));
app.route("/", apiRoutes);

const port = parseInt(process.env.PORT || "8001");
console.log(`🍳 Meal Planner API läuft auf http://localhost:${port}`);
serve({ fetch: app.fetch, port });
