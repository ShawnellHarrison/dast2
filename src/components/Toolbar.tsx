"use client";
import { Brain, FileText, ShoppingCart, Star } from "lucide-react";
import Link from "next/link";

export default function Toolbar({ onSuggest, isSuggesting }: { onSuggest: () => void; isSuggesting: boolean; }) {
  return (
    <div className="flex justify-between items-center mb-6 mt-2 animate-pulseSoft">
      <Link href="/">
        <h1 className="text-pink-200 text-2xl font-bold cursor-pointer">DASTERDLY</h1>
      </Link>

      <div className="flex gap-4">
        <button 
          onClick={onSuggest} 
          disabled={isSuggesting} 
          className="icon-bubble disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Suggest daily quests"
        >
          <Brain className={`w-7 h-7 ${isSuggesting ? 'animate-spin' : ''}`} />
        </button>

        <div className="relative icon-bubble">
          <ShoppingCart className="w-7 h-7" />
          <div className="absolute -top-1 -right-1 bg-red-500 w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center border-2 border-white/50">
            8
          </div>
        </div>
        
        <Link href="/writing">
          <div className="icon-bubble">
            <FileText className="w-7 h-7" />
          </div>
        </Link>

        <Link href="/pro">
            <div className="icon-bubble bg-gradient-to-br from-yellow-400 to-orange-500">
                <Star className="w-7 h-7" />
            </div>
        </Link>
      </div>
    </div>
  );
}
