import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen, Heart, Clock, Plus, X } from "lucide-react";

interface Recipe {
  id: number;
  title: string;
  description: string | null;
  prepTime: number | null;
  cookTime: number | null;
  servings: number;
  category: string | null;
  tags: string | null;
  isFavorite: number;
  thermomixSpeed: string | null;
  thermomixTemp: string | null;
  thermomixTime: string | null;
}

const API = "http://localhost:8001";

export const Route = createFileRoute("/recipes")({
  component: RecipesPage,
});

function RecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const fetchRecipes = async (q?: string) => {
    const url = q ? `${API}/recipes?q=${encodeURIComponent(q)}` : `${API}/recipes`;
    const res = await fetch(url);
    setRecipes(await res.json());
  };

  useEffect(() => { fetchRecipes(); }, []);

  const toggleFav = async (id: number) => {
    await fetch(`${API}/recipes/${id}/favorite`, { method: "PATCH" });
    fetchRecipes(search || undefined);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRecipes(search);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-orange-400" />
          Rezepte
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 rounded-xl font-medium transition"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Schließen" : "Neues Rezept"}
        </button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Rezepte suchen..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
        <button type="submit" className="px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-xl transition">
          Suchen
        </button>
      </form>

      {/* Recipe Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recipes.map((recipe) => (
          <div
            key={recipe.id}
            className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-orange-500/30 transition"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-lg font-bold">{recipe.title}</h3>
                <p className="text-sm text-gray-400">{recipe.description}</p>
              </div>
              <button onClick={() => toggleFav(recipe.id)} className="text-xl">
                {recipe.isFavorite ? "❤️" : "🤍"}
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              {recipe.category && (
                <span className="px-2 py-1 bg-gray-800 rounded-lg text-xs text-gray-300">
                  {recipe.category}
                </span>
              )}
              {recipe.tags?.split(",").map((tag) => (
                <span key={tag} className="px-2 py-1 bg-orange-900/30 text-orange-300 rounded-lg text-xs">
                  {tag.trim()}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {(recipe.prepTime || 0) + (recipe.cookTime || 0)} Min
              </span>
              <span>👥 {recipe.servings}</span>
              {recipe.thermomixSpeed && (
                <span className="text-orange-400">🌀 Thermomix</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
