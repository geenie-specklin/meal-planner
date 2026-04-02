"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardBody,
  Button,
  Input,
  Chip,
  Spinner,
} from "@heroui/react";
import { BookOpen, Heart, Clock, Search, Plus, Users } from "lucide-react";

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
}

const API = "http://localhost:8001";

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchRecipes = async (q?: string) => {
    const url = q
      ? `${API}/recipes?q=${encodeURIComponent(q)}`
      : `${API}/recipes`;
    const res = await fetch(url);
    setRecipes(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  const toggleFav = async (id: number) => {
    await fetch(`${API}/recipes/${id}/favorite`, { method: "PATCH" });
    fetchRecipes(search || undefined);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-orange-400" />
          Rezepte
        </h1>
        <Button
          color="warning"
          variant="shadow"
          startContent={<Plus className="w-4 h-4" />}
        >
          Neues Rezept
        </Button>
      </div>

      {/* Search */}
      <div className="flex gap-3 mb-6">
        <Input
          placeholder="Rezepte suchen..."
          value={search}
          onValueChange={setSearch}
          startContent={<Search className="w-4 h-4 text-gray-500" />}
          classNames={{
            input: "bg-transparent",
            inputWrapper: "bg-gray-900 border-gray-700",
          }}
        />
        <Button
          variant="flat"
          color="default"
          onPress={() => fetchRecipes(search)}
        >
          Suchen
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" color="warning" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recipes.map((recipe) => (
            <Card
              key={recipe.id}
              className="bg-gray-900 border border-gray-800 hover:border-orange-500/30 transition"
            >
              <CardBody className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-bold">{recipe.title}</h3>
                    <p className="text-sm text-gray-400">
                      {recipe.description}
                    </p>
                  </div>
                  <Button
                    isIconOnly
                    variant="light"
                    size="sm"
                    onPress={() => toggleFav(recipe.id)}
                  >
                    {recipe.isFavorite ? (
                      <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                    ) : (
                      <Heart className="w-5 h-5 text-gray-500" />
                    )}
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  {recipe.category && (
                    <Chip size="sm" variant="flat" color="default">
                      {recipe.category}
                    </Chip>
                  )}
                  {recipe.tags?.split(",").map((tag) => (
                    <Chip
                      key={tag}
                      size="sm"
                      variant="flat"
                      color="warning"
                    >
                      {tag.trim()}
                    </Chip>
                  ))}
                  {recipe.thermomixSpeed && (
                    <Chip size="sm" variant="flat" color="secondary">
                      🌀 Thermomix
                    </Chip>
                  )}
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {(recipe.prepTime || 0) + (recipe.cookTime || 0)} Min
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {recipe.servings}
                  </span>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
