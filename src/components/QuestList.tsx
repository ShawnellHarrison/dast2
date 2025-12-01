import { useState } from 'react';
import { Check, Trash2, Calendar as CalendarIcon, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { QuestDetailDialog } from './QuestDetailDialog';


export type Quest = {
  id: any;
  title: string;
  xp: number;
  category: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  createdAt: Date;
  userId: string;
  details?: string;
};

export default function QuestList({
  quests,
  onDelete,
  onUpdateQuest,
}: {
  quests: Quest[];
  onDelete: (id: any) => void;
  onUpdateQuest: (id: any, newQuest: Partial<Quest>) => void;
}) {
  const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);

  const handleUpdateDetails = (details: string) => {
    if (selectedQuest) {
      onUpdateQuest(selectedQuest.id, { details });
      setSelectedQuest(null);
    }
  };


  return (
    <>
      <div className="space-y-4">
        {quests.map((q) => (
          <div
            key={q.id}
            className={cn(
              "glass p-5 flex justify-between items-center group transition-all cursor-pointer",
              q.completed && "opacity-50"
            )}
            onClick={() => setSelectedQuest(q)}
          >
            <div>
              <div className="flex gap-2 items-center">
                <div className="xp-badge">+{q.xp} XP</div>
                {q.category === '...' ? (
                  <div className="flex items-center gap-1 text-sm text-blue-300 animate-pulse">
                    <Sparkles className="w-4 h-4" />
                    <span>Categorizing...</span>
                  </div>
                ) : (
                  <span className="text-blue-300 text-sm">{q.category}</span>
                )}
              </div>
              <p className={cn("mt-2 text-lg", q.completed && "line-through")}>{q.title}</p>
              <div className="flex items-center text-sm text-white/70 mt-1">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={'ghost'}
                      onClick={(e) => e.stopPropagation()}
                      className={cn(
                        'w-[240px] justify-start text-left font-normal hover:bg-white/10 p-1 h-auto',
                        !q.date && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {q.date ? format(new Date(q.date), 'PPP') : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start" onClick={(e) => e.stopPropagation()}>
                    <Calendar
                      mode="single"
                      selected={new Date(q.date)}
                      onSelect={(date) =>
                        onUpdateQuest(q.id, {
                          date: date ? format(date, 'yyyy-MM-dd') : '',
                        })
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(q.id); }}
                className="w-12 h-12 bg-red-500/70 rounded-full flex items-center justify-center border-2 border-red-300/50 hover:bg-red-500 transition-all active:scale-95 opacity-0 group-hover:opacity-100"
                aria-label={`Delete quest: ${q.title}`}
              >
                <Trash2 className="w-6 h-6" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onUpdateQuest(q.id, { completed: !q.completed }); }}
                className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all active:scale-95",
                  q.completed
                    ? "bg-gray-500/80 border-gray-300/50 hover:bg-gray-500"
                    : "bg-green-500/80 border-green-300/50 hover:bg-green-500"
                )}
                aria-label={`Complete quest: ${q.title}`}
              >
                <Check className="w-7 h-7" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <QuestDetailDialog
        quest={selectedQuest}
        onOpenChange={(isOpen) => !isOpen && setSelectedQuest(null)}
        onSave={handleUpdateDetails}
      />
    </>
  );
}
