"use client";

import { useState, useEffect, useMemo } from "react";
import Toolbar from "@/components/Toolbar";
import QuestInput from "@/components/QuestInput";
import QuestList, { type Quest } from "@/components/QuestList";
import StatCards from "@/components/StatCards";
import { suggestDailyQuests, type SuggestDailyQuestsInput, type SuggestDailyQuestsOutput } from "@/ai/flows/suggest-daily-quests";
import { categorizeQuest } from "@/ai/flows/categorize-quest";
import { Brain, ChevronLeft, ChevronRight } from "lucide-react";
import MasterCalendar from "@/components/MasterCalendar";
import { format } from "date-fns";
import { useAuth, useUser, useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking, initiateAnonymousSignIn } from "@/firebase";
import { collection, query, orderBy, doc, where } from "firebase/firestore";

export default function Page() {
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  // Sign in user anonymously if not logged in
  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);
  
  const questsCollectionRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'quests');
  }, [firestore, user]);

  const questsQuery = useMemoFirebase(() => {
    if (!questsCollectionRef) return null;
    return query(questsCollectionRef, orderBy('createdAt', 'desc'));
  }, [questsCollectionRef]);

  const { data: quests, isLoading: questsLoading } = useCollection<Quest>(questsQuery);

  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  if (isUserLoading || !currentDate || !user) {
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
    if (!questsCollectionRef) return;
    const today = format(currentDate, 'yyyy-MM-dd');
    const newQuest: Omit<Quest, 'id'> = { 
      title: text, 
      xp: 25, 
      category: "...", 
      date: today, 
      completed: false,
      createdAt: new Date(),
      userId: user!.uid
    };
    
    const newDocRef = await addDocumentNonBlocking(questsCollectionRef, newQuest);
    const newQuestId = newDocRef.id;

    try {
      const { category } = await categorizeQuest({ title: text });
      if (firestore) {
         const questDocToUpdate = doc(firestore, 'users', user!.uid, 'quests', newQuestId);
         updateDocumentNonBlocking(questDocToUpdate, { category });
      }
    } catch (error) {
      console.error("Failed to categorize quest:", error);
       if (firestore) {
         const questDocToUpdate = doc(firestore, 'users', user!.uid, 'quests', newQuestId);
         updateDocumentNonBlocking(questDocToUpdate, { category: 'General' });
      }
    }
  }

  function deleteQuest(id: any) {
    if (!firestore || !user) return;
    const questDocRef = doc(firestore, 'users', user.uid, 'quests', id);
    deleteDocumentNonBlocking(questDocRef);
  }
  
  function updateQuest(id: any, newQuestData: Partial<Quest>) {
     if (!firestore || !user) return;
     const questDocRef = doc(firestore, 'users', user.uid, 'quests', id);
     updateDocumentNonBlocking(questDocRef, newQuestData);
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
    if (!questsCollectionRef) return;
    setIsSuggesting(true);
    const today = format(currentDate, 'yyyy-MM-dd');
    try {
      const input: SuggestDailyQuestsInput = {
        pastProgress: "User has completed some basic quests and is on a 7-day streak.",
        interests: "Learning, personal growth, and staying organized.",
        questCategories: ["Learn", "Fitness", "Social", "Creative", "Chores"]
      };
      const suggestedQuests: SuggestDailyQuestsOutput = await suggestDailyQuests(input);
      
      for(const q of suggestedQuests) {
          const newQuest: Omit<Quest, 'id'> = {
            ...q,
            date: today, 
            completed: false,
            createdAt: new Date(),
            userId: user!.uid
          }
          await addDocumentNonBlocking(questsCollectionRef, newQuest);
      }
      
    } catch (error) {
      console.error("Failed to suggest quests:", error);
    } finally {
      setIsSuggesting(false);
    }
  }

  const questsForCurrentDate = quests ? quests.filter(q => q.date === format(currentDate, 'yyyy-MM-dd')) : [];

  return (
    <main className="max-w-2xl mx-auto">
      <div className="mt-2">
        <Toolbar onSuggest={handleSuggestQuests} isSuggesting={isSuggesting} />

        <div className="flex justify-between items-center pr-2 -mt-3 mb-4">
          <MasterCalendar quests={quests || []} />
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

        {(isSuggesting || questsLoading) && 
          <div className="flex items-center justify-center gap-3 text-white/80 my-4 p-4 glass">
            <Brain className="w-5 h-5 animate-spin" />
            <span>{isSuggesting ? 'Dasterdly is thinking of new quests...' : 'Loading quests...'}</span>
          </div>
        }

        <QuestList quests={questsForCurrentDate} onDelete={deleteQuest} onUpdateQuest={updateQuest} />
      </div>
    </main>
  );
}
