"use client";

import { useState, useEffect } from "react";
import Toolbar from "@/components/Toolbar";
import QuestInput from "@/components/QuestInput";
import QuestList, { type Quest } from "@/components/QuestList";
import StatCards from "@/components/StatCards";
import { suggestDailyQuests, type SuggestDailyQuestsInput, type SuggestDailyQuestsOutput } from "@/ai/flows/suggest-daily-quests";
import { categorizeQuest } from "@/ai/flows/categorize-quest";
import { Brain, ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import Link from 'next/link';
import MasterCalendar from "@/components/MasterCalendar";
import { format } from "date-fns";

const QUESTS_STORAGE_KEY = 'dasterdly-quests';

export default function Page() {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  // Load quests from localStorage on initial render
  useEffect(() => {
    setCurrentDate(new Date());

    try {
      const savedQuests = localStorage.getItem(QUESTS_STORAGE_KEY);
      if (savedQuests) {
        const parsedQuests = JSON.parse(savedQuests);
        if (Array.isArray(parsedQuests)) {
          setQuests(parsedQuests);
        }
      } else {
        // Start with a default quest if none are saved
        const today = format(new Date(), 'yyyy-MM-dd');
        setQuests([{ id: 1, title: "Read a chapter of a book", xp: 25, category: "Learn", date: today, completed: false }]);
      }
    } catch (error) {
      console.error('Failed to load quests from localStorage', error);
       const today = format(new Date(), 'yyyy-MM-dd');
       setQuests([{ id: 1, title: "Read a chapter of a book", xp: 25, category: "Learn", date: today, completed: false }]);
    }
  }, []);

  // Save quests to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(QUESTS_STORAGE_KEY, JSON.stringify(quests));
    } catch (error) {
      console.error('Failed to save quests to localStorage', error);
    }
  }, [quests]);
  
  if (!currentDate) {
    return (
      <main className="max-w-2xl mx-auto flex items-center justify-center h-screen">
        <div className="flex items-center justify-center gap-3 text-white/80 my-4 p-4 glass">
          <span>Loading...</span>
        </div>
      </main>
    );
  }

  const formattedDate = format(currentDate, 'eeee, MMMM d');
  const shortDate = format(currentDate, 'd EEE');

  async function addQuest(text: string) {
    const today = format(currentDate, 'yyyy-MM-dd');
    const newQuestId = Date.now();
    const newQuest: Quest = { id: newQuestId, title: text, xp: 25, category: "...", date: today, completed: false };
    
    setQuests(prevQuests => [newQuest, ...prevQuests]);

    try {
      const { category } = await categorizeQuest({ title: text });
      updateQuest(newQuestId, { category });
    } catch (error) {
      console.error("Failed to categorize quest:", error);
      updateQuest(newQuestId, { category: 'General' });
    }
  }

  function deleteQuest(id: any) {
    setQuests(prevQuests => prevQuests.filter(quest => quest.id !== id));
  }
  
  function updateQuest(id: any, newQuestData: Partial<Quest>) {
    setQuests(prevQuests => prevQuests.map(q => q.id === id ? { ...q, ...newQuestData } : q));
  }

  function handleDateChange(direction: 'prev' | 'next') {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setDate(newDate.getDate() - 1);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setCurrentDate(newDate);
  }

  async function handleSuggestQuests() {
    setIsSuggesting(true);
    const today = format(currentDate, 'yyyy-MM-dd');
    try {
      const input: SuggestDailyQuestsInput = {
        pastProgress: "User has completed some basic quests and is on a 7-day streak.",
        interests: "Learning, personal growth, and staying organized.",
        questCategories: ["Learn", "Fitness", "Social", "Creative", "Chores"]
      };
      const suggestedQuests: SuggestDailyQuestsOutput = await suggestDailyQuests(input);
      const newQuests: Quest[] = suggestedQuests.map((q, i) => ({ ...q, id: Date.now() + i, date: today, completed: false }));
      setQuests(prevQuests => [...newQuests, ...prevQuests]);
    } catch (error) {
      console.error("Failed to suggest quests:", error);
      // In a real app, we would show a toast notification here.
    } finally {
      setIsSuggesting(false);
    }
  }

  const questsForCurrentDate = quests.filter(q => q.date === format(currentDate, 'yyyy-MM-dd'));

  return (
    <main className="max-w-2xl mx-auto">
      <div className="mt-2">
        <Toolbar onSuggest={handleSuggestQuests} isSuggesting={isSuggesting} />

        <div className="flex justify-between items-center pr-2 -mt-3 mb-4">
          <MasterCalendar quests={quests} />
          <div className="xp-coin">7</div>
        </div>

        <QuestInput onAdd={addQuest} />
        <StatCards />

        <div className="flex justify-center items-center gap-4 text-lg font-semibold mb-4">
          <div onClick={() => handleDateChange('prev')} className="glass w-10 h-10 flex justify-center items-center cursor-pointer hover:bg-white/20 transition-colors"><ChevronLeft /></div>
          {formattedDate}
          <div onClick={() => handleDateChange('next')} className="glass w-10 h-10 flex justify-center items-center cursor-pointer hover:bg-white/20 transition-colors"><ChevronRight /></div>
        </div>
        
        <h3 className="text-lg text-white/90 mb-3">{shortDate}</h3>

        {isSuggesting && 
          <div className="flex items-center justify-center gap-3 text-white/80 my-4 p-4 glass">
            <Brain className="w-5 h-5 animate-spin" />
            <span>Dasterdly is thinking of new quests...</span>
          </div>
        }

        <QuestList quests={questsForCurrentDate} onDelete={deleteQuest} onUpdateQuest={updateQuest} />
      </div>
    </main>
  );
}
