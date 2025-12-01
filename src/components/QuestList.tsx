import { Check } from "lucide-react";

export type Quest = {
  id: any;
  title: string;
  xp: number;
  category: string;
};

export default function QuestList({ quests }: { quests: Quest[] }) {
  return (
    <div className="space-y-4">
      {quests.map((q) => (
        <div key={q.id} className="glass p-5 flex justify-between items-center">

          <div>
            <div className="flex gap-2 items-center">
              <div className="xp-badge">+{q.xp} XP</div>
              <span className="text-blue-300 text-sm">{q.category}</span>
            </div>
            <p className="mt-2 text-lg">{q.title}</p>
          </div>

          <button className="w-12 h-12 bg-green-500/80 rounded-full flex items-center justify-center border-2 border-green-300/50 hover:bg-green-500 transition-all active:scale-95" aria-label={`Complete quest: ${q.title}`}>
            <Check className="w-7 h-7" />
          </button>

        </div>
      ))}
    </div>
  );
}
