"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardBody,
  Button,
  Input,
  Checkbox,
  Spinner,
} from "@heroui/react";
import {
  ShoppingCart,
  Plus,
  Trash2,
  Sparkles,
} from "lucide-react";

interface ShoppingItem {
  id: number;
  name: string;
  amount: number | null;
  unit: string | null;
  checked: number;
}

const API = "http://localhost:8001";

export default function ShoppingPage() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [newItem, setNewItem] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    const res = await fetch(`${API}/shopping`);
    setItems(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
  }, []);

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
    setLoading(true);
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
          <Button
            color="warning"
            variant="shadow"
            startContent={<Sparkles className="w-4 h-4" />}
            onPress={generateFromPlan}
            isLoading={loading}
          >
            Aus Plan
          </Button>
          {checked.length > 0 && (
            <Button
              variant="flat"
              color="danger"
              startContent={<Trash2 className="w-4 h-4" />}
              onPress={clearChecked}
            >
              Abgehakt
            </Button>
          )}
        </div>
      </div>

      {/* Add item */}
      <form onSubmit={addItem} className="flex gap-3 mb-6">
        <Input
          placeholder="Artikel hinzufügen..."
          value={newItem}
          onValueChange={setNewItem}
          classNames={{
            input: "bg-transparent",
            inputWrapper: "bg-gray-900 border-gray-700",
          }}
        />
        <Button
          type="submit"
          color="warning"
          isIconOnly
        >
          <Plus className="w-5 h-5" />
        </Button>
      </form>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" color="warning" />
        </div>
      ) : (
        <div className="space-y-2">
          {unchecked.map((item) => (
            <Card
              key={item.id}
              className="bg-gray-900 border border-gray-800"
            >
              <CardBody className="p-4 flex flex-row items-center gap-3">
                <Checkbox
                  size="lg"
                  color="success"
                  onChange={() => toggleCheck(item.id)}
                />
                <span className="flex-1">{item.name}</span>
                {item.amount && (
                  <span className="text-sm text-gray-500">
                    {item.amount} {item.unit}
                  </span>
                )}
                <Button
                  isIconOnly
                  size="sm"
                  variant="light"
                  color="danger"
                  onPress={() => deleteItem(item.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </CardBody>
            </Card>
          ))}

          {checked.length > 0 && (
            <>
              <p className="text-sm text-gray-500 mt-6 mb-2">
                ✅ Abgehakt
              </p>
              {checked.map((item) => (
                <Card
                  key={item.id}
                  className="bg-gray-900/50 border border-gray-800/50 opacity-50"
                >
                  <CardBody className="p-4 flex flex-row items-center gap-3">
                    <Checkbox
                      size="lg"
                      color="success"
                      defaultSelected
                      onChange={() => toggleCheck(item.id)}
                    />
                    <span className="flex-1 line-through">{item.name}</span>
                    {item.amount && (
                      <span className="text-sm text-gray-500">
                        {item.amount} {item.unit}
                      </span>
                    )}
                    <Button
                      isIconOnly
                      size="sm"
                      variant="light"
                      color="danger"
                      onPress={() => deleteItem(item.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </CardBody>
                </Card>
              ))}
            </>
          )}

          {items.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-4xl mb-4">🛒</p>
              <p>Noch keine Einträge</p>
              <p className="text-sm mt-2">
                Klick "Aus Plan" um automatisch eine Einkaufsliste zu
                generieren
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
