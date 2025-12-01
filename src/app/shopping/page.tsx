'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Plus, Trash2, Sparkles, ShoppingBag, Check } from 'lucide-react';
import { categorizeShoppingItem } from '@/ai/flows/categorize-shopping-item';

type ShoppingItem = {
  id: number;
  name: string;
  category: string;
  completed: boolean;
};

const SHOPPING_LIST_STORAGE_KEY = 'dasterdly-shopping-list';

export default function ShoppingPage() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [newItemName, setNewItemName] = useState('');

  // Load items from localStorage
  useEffect(() => {
    try {
      const savedItems = localStorage.getItem(SHOPPING_LIST_STORAGE_KEY);
      if (savedItems) {
        const parsedItems = JSON.parse(savedItems);
        if (Array.isArray(parsedItems)) {
          setItems(parsedItems);
        }
      } else {
        setItems([
            { id: 1, name: 'Milk', category: 'Dairy', completed: false },
            { id: 2, name: 'Bread', category: 'Pantry', completed: true },
        ]);
      }
    } catch (error) {
      console.error('Failed to load shopping list from localStorage', error);
      setItems([
        { id: 1, name: 'Milk', category: 'Dairy', completed: false },
        { id: 2, name: 'Bread', category: 'Pantry', completed: true },
    ]);
    }
  }, []);

  // Save items to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SHOPPING_LIST_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Failed to save shopping list to localStorage', error);
    }
  }, [items]);

  const updateItem = (id: number, updatedData: Partial<ShoppingItem>) => {
    setItems(prevItems => prevItems.map(item => item.id === id ? { ...item, ...updatedData } : item));
  };

  const addItem = async () => {
    if (!newItemName.trim()) return;
    const newItemId = Date.now();
    const newItem: ShoppingItem = {
      id: newItemId,
      name: newItemName.trim(),
      category: '...',
      completed: false,
    };
    setItems(prevItems => [newItem, ...prevItems]);
    setNewItemName('');

    try {
        const { category } = await categorizeShoppingItem({ itemName: newItem.name });
        updateItem(newItemId, { category });
    } catch (error) {
        console.error("Failed to categorize item:", error);
        updateItem(newItemId, { category: 'General' });
    }
  };

  const deleteItem = (id: number) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const toggleItemCompletion = (id: number) => {
    setItems(
      items.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  return (
    <main className="max-w-2xl mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <Link href="/">
          <Button variant="ghost" className="text-white hover:bg-white/10">
            <ChevronLeft className="w-5 h-5 mr-2" /> Back to Quests
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-pink-200">Shopping List</h1>
        <div />
      </div>

      {/* Add Item Input */}
      <div className="pulse-box bg-gradient-to-r from-cyan-500 to-blue-500 p-4 rounded-2xl shadow-xl flex items-center gap-3 mb-8">
        <input
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addItem()}
          placeholder="Add an item (e.g., 'Apples')"
          className="flex-1 bg-transparent text-white placeholder-white/60 focus:outline-none text-lg"
          aria-label="Add a new shopping item"
        />
        <button
          onClick={addItem}
          className="w-12 h-12 bg-white/30 rounded-full flex items-center justify-center active:scale-95 transition"
          aria-label="Submit new item"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      {/* Shopping List */}
      <div className="space-y-4">
        {items.length > 0 ? (
            items.map((item) => (
                <div
                key={item.id}
                className={`glass p-5 flex justify-between items-center group transition-all ${
                    item.completed ? 'opacity-50' : ''
                }`}
                >
                <div className="flex items-center gap-4">
                    <button
                    onClick={() => toggleItemCompletion(item.id)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all active:scale-95 ${
                        item.completed
                        ? 'bg-green-500/80 border-green-300/50 hover:bg-green-500'
                        : 'bg-white/20 border-white/30 hover:bg-white/40'
                    }`}
                    aria-label={`Mark ${item.name} as ${item.completed ? 'incomplete' : 'complete'}`}
                    >
                    {item.completed && <Check className="w-5 h-5" />}
                    </button>
                    <div>
                    <p
                        className={`text-lg ${
                        item.completed ? 'line-through text-white/70' : 'text-white'
                        }`}
                    >
                        {item.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                        {item.category === '...' ? (
                            <div className="flex items-center gap-1 text-sm text-cyan-300 animate-pulse">
                                <Sparkles className="w-4 h-4" />
                                <span>Categorizing...</span>
                            </div>
                        ) : (
                            <span className="text-cyan-300 text-sm">{item.category}</span>
                        )}
                    </div>
                    </div>
                </div>
                <button
                    onClick={() => deleteItem(item.id)}
                    className="w-10 h-10 bg-red-500/70 rounded-full flex items-center justify-center border-2 border-red-300/50 hover:bg-red-500 transition-all active:scale-95 opacity-0 group-hover:opacity-100"
                    aria-label={`Delete item: ${item.name}`}
                >
                    <Trash2 className="w-5 h-5" />
                </button>
                </div>
            ))
        ) : (
            <div className="glass p-8 text-center">
                <ShoppingBag className="w-12 h-12 mx-auto text-white/50 mb-4" />
                <h3 className="text-xl font-semibold text-white/80">Your Shopping List is Empty</h3>
                <p className="text-white/60 mt-2">Add items above to get started!</p>
            </div>
        )}
      </div>
    </main>
  );
}
