"use client";

import { useState, useEffect } from "react";
import Toolbar from "@/components/Toolbar";
import QuestInput from "@/components/QuestInput";
import QuestList, { type Quest } from "@/components/QuestList";
import StatCards from "@/components/StatCards";
import { suggestDailyQuests, type SuggestDailyQuestsInput, type SuggestDailyQuestsOutput } from "@/ai/flows/suggest-daily-quests";
import { Brain, ChevronLeft, ChevronRight } from "lucide-react";
import Link from 'next/link';

export default function Page() {
  const [quests, setQuests] = useState<Quest[]>([
    { id: 1, title: "Read a chapter of a book", xp: 25, category: "Learn" }
  ]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [currentDate, setCurrentDate] = useState('');
  const [shortDate, setShortDate] = useState('');

  useEffect(() => {
    const today = new Date();
    const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' };
    setCurrentDate(today.toLocaleDateString('en-US', dateOptions));
    const shortDateStr = `${today.getDate()} ${today.toLocaleDateString('en-US', { weekday: 'short' })}`;
    setShortDate(shortDateStr);
  }, []);

  function addQuest(text: string) {
    setQuests(prevQuests => [{ id: Date.now(), title: text, xp: 25, category: "General" }, ...prevQuests]);
  }

  function deleteQuest(id: any) {
    setQuests(prevQuests => prevQuests.filter(quest => quest.id !== id));
  }
  
  async function handleSuggestQuests() {
    setIsSuggesting(true);
    try {
      const input: SuggestDailyQuestsInput = {
        pastProgress: "User has completed some basic quests and is on a 7-day streak.",
        interests: "Learning, personal growth, and staying organized.",
        questCategories: ["Learn", "Fitness", "Social", "Creative", "Chores"]
      };
      const suggestedQuests: SuggestDailyQuestsOutput = await suggestDailyQuests(input);
      const newQuests: Quest[] = suggestedQuests.map(q => ({ ...q, id: Math.random() * 1000000 }));
      setQuests(prevQuests => [...newQuests, ...prevQuests]);
    } catch (error) {
      console.error("Failed to suggest quests:", error);
      // In a real app, we would show a toast notification here.
    } finally {
      setIsSuggesting(false);
    }
  }

  return (
    <main className="max-w-2xl mx-auto">
      <div className="mt-2">
        <Toolbar onSuggest={handleSuggestQuests} isSuggesting={isSuggesting} />

        <div className="flex justify-end pr-2 -mt-3 mb-4">
          <div className="xp-coin">7</div>
        </div>

        <QuestInput onAdd={addQuest} />
        <StatCards />

        <div className="flex justify-center items-center gap-4 text-lg font-semibold mb-4">
          <div className="glass w-10 h-10 flex justify-center items-center cursor-pointer hover:bg-white/20 transition-colors"><ChevronLeft /></div>
          {currentDate}
          <div className="glass w-10 h-10 flex justify-center items-center cursor-pointer hover:bg-white/20 transition-colors"><ChevronRight /></div>
        </div>
        
        <h3 className="text-lg text-white/90 mb-3">{shortDate}</h3>

        {isSuggesting && 
          <div className="flex items-center justify-center gap-3 text-white/80 my-4 p-4 glass">
            <Brain className="w-5 h-5 animate-spin" />
            <span>Dasterdly is thinking of new quests...</span>
          </div>
        }

        <QuestList quests={quests} onDelete={deleteQuest} />
      </div>
    </main>
  );
}
