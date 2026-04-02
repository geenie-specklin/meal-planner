import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card, CardBody, Button, Spinner } from "@heroui/react";
import { CalendarDays, Shuffle, ChefHat, Clock } from "lucide-react";

interface MealPlan {
  id: number;
  date: string;
  mealType: string;
  recipeId: number | null;
  customMeal: string | null;
  servings: number;
  recipeTitle: string | null;
  recipeTime: number | null;
}

const API = "http://localhost:8001";
const DAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

export const Route = createFileRoute("/")({
  component: WeekPage,
});

function WeekPage() {
  const [plans, setPlans] = useState<MealPlan[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPlans = async () => {
    const today = new Date().toISOString().split("T")[0];
    const nextWeek = new Date(Date.now() + 7 * 86400000)
      .toISOString()
      .split("T")[0];
    const res = await fetch(`${API}/mealplan?from=${today}&to=${nextWeek}`);
    setPlans(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const generateWeek = async () => {
    setLoading(true);
    await fetch(`${API}/mealplan/generate`, { method: "POST" });
    await fetchPlans();
  };

  const deletePlan = async (id: number) => {
    await fetch(`${API}/mealplan/${id}`, { method: "DELETE" });
    fetchPlans();
  };

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split("T")[0];
    const dayName = DAYS[date.getDay()];
    return {
      dateStr,
      dayName,
      day: date.getDate(),
      month: date.getMonth() + 1,
    };
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <CalendarDays className="w-8 h-8 text-orange-400" />
          Wochenplan
        </h1>
        <Button
          color="warning"
          variant="shadow"
          startContent={<Shuffle className="w-4 h-4" />}
          onPress={generateWeek}
          isLoading={loading}
        >
          Woche planen
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" color="warning" />
        </div>
      ) : (
        <div className="grid gap-3">
          {weekDays.map((day) => {
            const plan = plans.find((p) => p.date === day.dateStr);
            return (
              <Card
                key={day.dateStr}
                className="bg-gray-900 border border-gray-800"
              >
                <CardBody className="flex flex-row items-center gap-4 p-4">
                  <div className="w-16 text-center shrink-0">
                    <p className="text-xs text-gray-500 uppercase">
                      {day.dayName}
                    </p>
                    <p className="text-2xl font-bold">
                      {day.day}.{day.month}
                    </p>
                  </div>
                  <div className="flex-1">
                    {plan ? (
                      <div className="flex items-center gap-2">
                        <ChefHat className="w-5 h-5 text-orange-400" />
                        <div>
                          <p className="font-medium">
                            {plan.recipeTitle || plan.customMeal || "—"}
                          </p>
                          {plan.recipeTime && (
                            <div className="flex items-center gap-1 text-sm text-gray-500">
                              <Clock className="w-3 h-3" />
                              {plan.recipeTime} Min
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-500 italic">
                        Noch nichts geplant
                      </p>
                    )}
                  </div>
                  {plan && (
                    <Button
                      size="sm"
                      color="danger"
                      variant="light"
                      isIconOnly
                      onPress={() => deletePlan(plan.id)}
                    >
                      ✕
                    </Button>
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
