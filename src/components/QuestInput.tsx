"use client";
import { useState } from "react";
import { Plus } from "lucide-react";

export default function QuestInput({ onAdd }: { onAdd: (text: string) => void }) {
  const [text, setText] = useState("");

  function submit() {
    if (!text.trim()) return;
    onAdd(text);
    setText("");
  }

  return (
    <div className="pulse-box bg-gradient-to-r from-purple-500 to-pink-500 p-4 rounded-2xl shadow-xl flex items-center gap-3 mb-8">
      <span className="text-xl">✨</span>

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        placeholder="Add a quest…"
        className="flex-1 bg-transparent text-white placeholder-white/60 focus:outline-none text-lg"
        aria-label="Add a new quest"
      />

      <button
        onClick={submit}
        className="w-12 h-12 bg-white/30 rounded-full flex items-center justify-center active:scale-95 transition"
        aria-label="Submit new quest"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}
