import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShoppingCart, Check, Trash2, Plus, Sparkles } from "lucide-react";

interface ShoppingItem {
  id: number;
  name: string;
  amount: number | null;
  unit: string | null;
  checked: number;
}

const API = "http://localhost:8001";

export const Route = createFileRoute("/shopping")({
  component: ShoppingPage,
});

function ShoppingPage() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [newItem, setNewItem] = useState("");

  const fetchItems = async () => {
    const res = await fetch(`${API}/shopping`);
    setItems(await res.json());
  };

  useEffect(() => { fetchItems(); }, []);

  const toggleCheck = async (id: number) => {
    await fetch(`${API}/shopping/${id}/check`, { method: "PATCH" });
    fetchItems();
  };

  const deleteItem = async (id: number) => {
    await fetch(`${API}/shopping/${id}`, { method: "DELETE" });
    fetchItems();
  };

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    await fetch(`${API}/shopping`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newItem }),
    });
    setNewItem("");
    fetchItems();
  };

  const generateFromPlan = async () => {
    await fetch(`${API}/shopping/generate`, { method: "POST" });
    fetchItems();
  };

  const clearChecked = async () => {
    await fetch(`${API}/shopping/clear-checked`, { method: "DELETE" });
    fetchItems();
  };

  const unchecked = items.filter((i) => !i.checked);
  const checked = items.filter((i) => i.checked);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <ShoppingCart className="w-8 h-8 text-orange-400" />
          Einkaufsliste
        </h1>
        <div className="flex gap-2">
          <button
            onClick={generateFromPlan}
            className="flex items-center gap-2 px-4 py-2.5 bg-orange-600 hover:bg-orange-700 rounded-xl font-medium transition text-sm"
          >
            <Sparkles className="w-4 h-4" />
            Aus Plan
          </button>
          {checked.length > 0 && (
            <button
              onClick={clearChecked}
              className="flex items-center gap-2 px-4 py-2.5 bg-gray-800 hover:bg-red-900/50 rounded-xl transition text-sm"
            >
              <Trash2 className="w-4 h-4" />
              Abgehakt löschen
            </button>
          )}
        </div>
      </div>

      {/* Add item */}
      <form onSubmit={addItem} className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Artikel hinzufügen..."
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          className="flex-1 px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
        <button type="submit" className="px-6 py-3 bg-orange-600 hover:bg-orange-700 rounded-xl transition">
          <Plus className="w-5 h-5" />
        </button>
      </form>

      {/* Items */}
      <div className="space-y-2">
        {unchecked.map((item) => (
          <div
            key={item.id}
            className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-3 hover:border-gray-700 transition"
          >
            <button
              onClick={() => toggleCheck(item.id)}
              className="w-6 h-6 rounded-full border-2 border-gray-600 hover:border-green-500 transition flex items-center justify-center"
            />
            <span className="flex-1">{item.name}</span>
            {item.amount && (
              <span className="text-sm text-gray-500">
                {item.amount} {item.unit}
              </span>
            )}
            <button onClick={() => deleteItem(item.id)} className="text-gray-500 hover:text-red-400 transition">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        {checked.length > 0 && (
          <>
            <p className="text-sm text-gray-500 mt-6 mb-2">✅ Abgehakt</p>
            {checked.map((item) => (
              <div
                key={item.id}
                className="bg-gray-900/50 border border-gray-800/50 rounded-xl p-4 flex items-center gap-3 opacity-50"
              >
                <button
                  onClick={() => toggleCheck(item.id)}
                  className="w-6 h-6 rounded-full bg-green-600 flex items-center justify-center"
                >
                  <Check className="w-4 h-4 text-white" />
                </button>
                <span className="flex-1 line-through">{item.name}</span>
                {item.amount && (
                  <span className="text-sm text-gray-500">
                    {item.amount} {item.unit}
                  </span>
                )}
                <button onClick={() => deleteItem(item.id)} className="text-gray-500 hover:text-red-400 transition">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </>
        )}

        {items.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-4xl mb-4">🛒</p>
            <p>Noch keine Einträge</p>
            <p className="text-sm mt-2">
              Klick "Aus Plan" um automatisch eine Einkaufsliste zu generieren
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
