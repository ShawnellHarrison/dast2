import type { User } from '@/types/user';

export default function StatCards({ user }: { user: User | null }) {
  const level = user?.level ?? 1;
  const experiencePoints = user?.experiencePoints ?? 0;
  const daysActive = user?.daysActive ?? 1;

  // Simple logic to calculate XP needed for next level
  const xpForNextLevel = level * 300;
  const xpLeft = xpForNextLevel - experiencePoints;

  return (
    <div className="grid grid-cols-3 gap-3 mb-8">
      <div className="glass p-4 text-center">
        <div className="text-yellow-300 text-xl" aria-hidden="true">
          ⚡
        </div>
        <div className="text-2xl font-semibold">{level}</div>
        <div className="text-sm text-white/60">Level</div>
      </div>

      <div className="glass p-4 text-center">
        <div className="text-yellow-300 text-xl" aria-hidden="true">
          ⭐
        </div>
        <div className="text-2xl font-semibold">{experiencePoints}</div>
        <div className="text-sm text-white/60">{xpLeft} XP left</div>
      </div>

      <div className="glass p-4 text-center">
        <div className="text-orange-400 text-xl" aria-hidden="true">
          🔥
        </div>
        <div className="text-2xl font-semibold">{daysActive}</div>
        <div className="text-sm text-white/60">days active</div>
      </div>
    </div>
  );
}
