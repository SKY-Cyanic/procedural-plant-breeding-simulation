import { useMemo } from 'react';
import { Trophy, Target, Check } from 'lucide-react';
import { usePlantStore } from '@/stores/usePlantStore';
import { CHALLENGES } from '@/challenges/challenges';

export default function ChallengePanel() {
  const plants = usePlantStore((s) => s.plants);
  const stats = useMemo(() => {
    const completedIds = new Set<string>();
    for (const p of plants) {
      for (const c of CHALLENGES) if (c.check(p.dna)) completedIds.add(c.id);
    }
    const total = CHALLENGES.length;
    const done = completedIds.size;
    return { total, done, percent: Math.round((done / total) * 100), completedIds };
  }, [plants]);

  return (
    <div className="nv-card p-6">
      <div className="nv-corner-square" />
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[#76b900]" />
          <div className="nv-eyebrow">도전과제</div>
        </div>
        <div className="text-xs font-mono font-bold text-[#76b900]">{stats.done}/{stats.total} ({stats.percent}%)</div>
      </div>
      <div className="w-full bg-[#f7f7f7] h-2 border border-[#cccccc] mb-6" style={{ borderRadius: 2 }}>
        <div className="bg-[#76b900] h-full" style={{ width: `${stats.percent}%` }} />
      </div>
      <div className="space-y-3">
        {CHALLENGES.map((c) => {
          const done = stats.completedIds.has(c.id);
          return (
            <div key={c.id} className={`p-3 border flex items-start gap-3 ${done ? 'bg-[#76b900]/10 border-[#76b900]' : 'bg-white border-[#cccccc]'}`} style={{ borderRadius: 2 }}>
              <div className={`w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5 ${done ? 'bg-[#76b900] text-black' : 'bg-[#f7f7f7] text-[#757575]'}`} style={{ borderRadius: 2 }}>
                {done ? <Check className="w-3.5 h-3.5" /> : <Target className="w-3.5 h-3.5" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold leading-tight flex items-center gap-2">{c.title}<span className={`text-[10px] px-1.5 py-0.5 font-bold uppercase ${done ? 'bg-[#76b900] text-black' : 'bg-[#1a1a1a] text-white'}`} style={{ borderRadius: 2 }}>{c.difficulty}</span></div>
                <div className="text-xs text-[#757575] mt-0.5">{c.description}</div>
                <div className="text-[11px] text-[#1a1a1a] mt-1 font-mono">{c.hint} · {c.reward}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
