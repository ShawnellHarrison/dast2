import { Check, Trash2 } from "lucide-react";

export type Quest = {
  id: any;
  title: string;
  xp: number;
  category: string;
};

export default function QuestList({ quests, onDelete }: { quests: Quest[], onDelete: (id: any) => void }) {
  return (
    <div className="space-y-4">
      {quests.map((q) => (
        <div key={q.id} className="glass p-5 flex justify-between items-center group">

          <div>
            <div className="flex gap-2 items-center">
              <div className="xp-badge">+{q.xp} XP</div>
              <span className="text-blue-300 text-sm">{q.category}</span>
            </div>
            <p className="mt-2 text-lg">{q.title}</p>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => onDelete(q.id)}
              className="w-12 h-12 bg-red-500/70 rounded-full flex items-center justify-center border-2 border-red-300/50 hover:bg-red-500 transition-all active:scale-95 opacity-0 group-hover:opacity-100" 
              aria-label={`Delete quest: ${q.title}`}
            >
              <Trash2 className="w-6 h-6" />
            </button>
            <button className="w-12 h-12 bg-green-500/80 rounded-full flex items-center justify-center border-2 border-green-300/50 hover:bg-green-500 transition-all active:scale-95" aria-label={`Complete quest: ${q.title}`}>
              <Check className="w-7 h-7" />
            </button>
          </div>

        </div>
      ))}
    </div>
  );
}
