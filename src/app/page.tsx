
"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from 'next/navigation';
import Toolbar from "@/components/Toolbar";
import QuestInput from "@/components/QuestInput";
import QuestList, { type Quest } from "@/components/QuestList";
import StatCards from "@/components/StatCards";
import { suggestDailyQuests, type SuggestDailyQuestsInput, type SuggestDailyQuestsOutput } from "@/ai/flows/suggest-daily-quests";
import { categorizeQuest } from "@/ai/flows/categorize-quest";
import { isFoodItem } from "@/ai/flows/is-food-item";
import { Brain, ChevronLeft, ChevronRight } from "lucide-react";
import MasterCalendar from "@/components/MasterCalendar";
import { format } from "date-fns";
import { useAuth, useUser, useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking, setDocumentNonBlocking, useDoc } from "@/firebase";
import { collection, query, orderBy, doc, where, increment } from "firebase/firestore";
import { ConfirmationDialog } from "@/components/ConfirmationDialog";
import type { User as DasterdlyUser } from "@/types/user";

const SHOPPING_LIST_STORAGE_KEY = 'dasterdly-shopping-list';

type ShoppingItem = {
  id: number;
  name: string;
  category: string;
  completed: boolean;
};


export default function Page() {
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  const [foodItemPrompt, setFoodItemPrompt] = useState<{ open: boolean; itemName: string }>({ open: false, itemName: '' });

  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  
  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  
  const { data: userData, isLoading: isUserDataLoading } = useDoc<DasterdlyUser>(userDocRef);

  // Leveling logic
  useEffect(() => {
    if (!userData || !userDocRef) return;
  
    const xpForNextLevel = userData.level * 300;
    if (userData.experiencePoints >= xpForNextLevel) {
      const newLevel = userData.level + 1;
      const remainingXp = userData.experiencePoints - xpForNextLevel;
      updateDocumentNonBlocking(userDocRef, {
        level: newLevel,
        experiencePoints: remainingXp
      });
      // You could add a toast notification here to celebrate the level up!
    }
  }, [userData, userDocRef]);


  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [isUserLoading, user, router]);
  
  // Create user document if it doesn't exist
  useEffect(() => {
    if (userDocRef && !isUserDataLoading && !userData && user) {
      const newUser: DasterdlyUser = {
        id: user.uid,
        email: user.email || null,
        level: 1,
        experiencePoints: 0,
        daysActive: 1,
        isPro: false,
        trialEnds: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      };
      setDocumentNonBlocking(userDocRef, newUser, { merge: false });
    }
  }, [userDocRef, isUserDataLoading, userData, user]);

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

  // Show loading state while waiting for user, user data, or date
  if (isUserLoading || !user || !currentDate || isUserDataLoading) {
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
    // First, check if it's a food item.
    try {
      const { isFood, itemName } = await isFoodItem({ text });
      if (isFood) {
        setFoodItemPrompt({ open: true, itemName });
        // Don't create a quest, let the user decide.
        return;
      }
    } catch (error) {
      console.error("Failed to check for food item:", error);
      // Continue to add as a regular quest if AI fails
    }
    
    if (!questsCollectionRef || !user) return;
    const today = format(currentDate, 'yyyy-MM-dd');
    const newQuest: Omit<Quest, 'id' | 'createdAt'> = { 
      title: text, 
      xp: 25, 
      category: "...", 
      date: today, 
      completed: false,
      userId: user.uid
    };
    
    const newDocRef = await addDocumentNonBlocking(questsCollectionRef, { ...newQuest, createdAt: new Date() });
    
    if(!newDocRef) return;
    const newQuestId = newDocRef.id;

    try {
      const { category } = await categorizeQuest({ title: text });
      if (firestore) {
         const questDocToUpdate = doc(firestore, 'users', user.uid, 'quests', newQuestId);
         updateDocumentNonBlocking(questDocToUpdate, { category });
      }
    } catch (error) {
      console.error("Failed to categorize quest:", error);
       if (firestore) {
         const questDocToUpdate = doc(firestore, 'users', user.uid, 'quests', newQuestId);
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
     if (!firestore || !user || !userDocRef) return;
     const questDocRef = doc(firestore, 'users', user.uid, 'quests', id);
     updateDocumentNonBlocking(questDocRef, newQuestData);

     const quest = quests?.find(q => q.id === id);
     if (!quest) return;

     // If the 'completed' status is changing, update user XP
     if (typeof newQuestData.completed === 'boolean') {
        const xpChange = newQuestData.completed ? quest.xp : -quest.xp;
        updateDocumentNonBlocking(userDocRef, {
            experiencePoints: increment(xpChange)
        });
     }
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
    if (!user) {
      alert("You must be logged in to get suggestions.");
      return;
    }
    if (!questsCollectionRef || !user) return;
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
          const newQuest: Omit<Quest, 'id' | 'createdAt'> = {
            ...q,
            date: today, 
            completed: false,
            userId: user.uid
          }
          await addDocumentNonBlocking(questsCollectionRef, { ...newQuest, createdAt: new Date() });
      }
      
    } catch (error) {
      console.error("Failed to suggest quests:", error);
    } finally {
      setIsSuggesting(false);
    }
  }

  const handleAddFoodToShoppingList = () => {
    const itemName = foodItemPrompt.itemName;
    if (!itemName) return;

    try {
      const savedItems = localStorage.getItem(SHOPPING_LIST_STORAGE_KEY);
      const items: ShoppingItem[] = savedItems ? JSON.parse(savedItems) : [];
      const newItem: ShoppingItem = {
        id: Date.now(),
        name: itemName,
        category: 'Uncategorized', // Will be categorized on shopping page
        completed: false,
      };
      const updatedItems = [newItem, ...items];
      localStorage.setItem(SHOPPING_LIST_STORAGE_KEY, JSON.stringify(updatedItems));
    } catch (error) {
      console.error('Failed to add to shopping list:', error);
    }
    
    setFoodItemPrompt({ open: false, itemName: '' });
  };

  const questsForCurrentDate = quests ? quests.filter(q => q.date === format(currentDate, 'yyyy-MM-dd')) : [];

  return (
    <main className="max-w-2xl mx-auto">
      <ConfirmationDialog
        open={foodItemPrompt.open}
        onOpenChange={(open) => setFoodItemPrompt({ ...foodItemPrompt, open })}
        onConfirm={handleAddFoodToShoppingList}
        title="Add to Shopping List?"
        description={`It looks like "${foodItemPrompt.itemName}" is a grocery item. Would you like to add it to your shopping list?`}
        confirmText="Add to List"
        cancelText="No, Thanks"
      />
      <div className="mt-2">
        <Toolbar onSuggest={handleSuggestQuests} isSuggesting={isSuggesting} />

        <div className="flex justify-between items-center pr-2 -mt-3 mb-4">
          <MasterCalendar quests={quests || []} />
          <div className="xp-coin">{userData?.daysActive || 1}</div>
        </div>

        <QuestInput onAdd={addQuest} />
        <StatCards user={userData} />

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
