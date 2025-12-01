export default function StatCards() {
  return (
    <div className="grid grid-cols-3 gap-3 mb-8">

      <div className="glass p-4 text-center">
        <div className="text-yellow-300 text-xl" aria-hidden="true">⚡</div>
        <div className="text-2xl font-semibold">2</div>
        <div className="text-sm text-white/60">Warrior</div>
      </div>

      <div className="glass p-4 text-center">
        <div className="text-yellow-300 text-xl" aria-hidden="true">⭐</div>
        <div className="text-2xl font-semibold">2,450</div>
        <div className="text-sm text-white/60">550 XP left</div>
      </div>

      <div className="glass p-4 text-center">
        <div className="text-orange-400 text-xl" aria-hidden="true">🔥</div>
        <div className="text-2xl font-semibold">7</div>
        <div className="text-sm text-white/60">days active</div>
      </div>

    </div>
  );
}
