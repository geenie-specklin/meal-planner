import { createRouter } from "@tanstack/react-router";
import { Route as RootRoute } from "./routes/__root";
import { Route as IndexRoute } from "./routes/index";
import { Route as RecipesRoute } from "./routes/recipes";
import { Route as ShoppingRoute } from "./routes/shopping";

const routeTree = RootRoute.addChildren([
  IndexRoute,
  RecipesRoute,
  ShoppingRoute,
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
