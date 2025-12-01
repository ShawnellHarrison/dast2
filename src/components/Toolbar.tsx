"use client";
import { Brain, ShoppingCart, Star } from "lucide-react";

export default function Toolbar({ onSuggest, isSuggesting }: { onSuggest: () => void; isSuggesting: boolean; }) {
  return (
    <div className="flex justify-between items-center mb-6 mt-2">
      <h1 className="text-pink-200 text-2xl font-bold">DASTERDLY</h1>

      <div className="flex gap-4">
        <button 
          onClick={onSuggest} 
          disabled={isSuggesting} 
          className="icon-bubble animate-pulseSoft disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Suggest daily quests"
        >
          <Brain className={`w-7 h-7 ${isSuggesting ? 'animate-spin' : ''}`} />
        </button>

        <div className="relative icon-bubble animate-pulseSoft">
          <ShoppingCart className="w-7 h-7" />
          <div className="absolute -top-1 -right-1 bg-red-500 w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center border-2 border-white/50">
            8
          </div>
        </div>

        <div className="icon-bubble bg-gradient-to-br from-yellow-400 to-orange-500 animate-pulseSoft">
          <Star className="w-7 h-7" />
        </div>
      </div>
    </div>
  );
}
