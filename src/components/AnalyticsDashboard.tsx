import { useMemo } from 'react';
import { BarChart3, Activity, GitBranch } from 'lucide-react';
import { usePlantStore } from '@/stores/usePlantStore';
import { calculateDeformityScore } from '@/genetics';
import { calculateFitnessScore } from '@/lib/fitness';
import { DNA_KEYS } from '@/dna';

export default function AnalyticsDashboard() {
  const plants = usePlantStore((s) => s.plants);
  const data = useMemo(() => {
    if (plants.length === 0) return null;
    const deformities = plants.map((p) => calculateDeformityScore(p.dna));
    const fitnesses = plants.map((p) => calculateFitnessScore(p.dna));
    const avgDef = deformities.reduce((a, b) => a + b, 0) / deformities.length;
    const avgFit = fitnesses.reduce((a, b) => a + b, 0) / fitnesses.length;
    const maxDef = Math.max(...deformities);
    const minDef = Math.min(...deformities);
    // Top variable genes (variance)
    const variances = DNA_KEYS.map((k) => {
      const vals = plants.map((p) => p.dna[k]);
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const v = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length;
      return { key: k, variance: v };
    }).sort((a, b) => b.variance - a.variance).slice(0, 8);
    const genDist = [...new Set(plants.map((p) => p.generation))].sort((a, b) => a - b);
    const synergies = plants.flatMap((p) => p.synergies || []);
    const synergyCount = new Map<string, number>();
    synergies.forEach((s) => synergyCount.set(s, (synergyCount.get(s) || 0) + 1));
    return { avgDef, avgFit, maxDef, minDef, variances, genDist, synergyCount, count: plants.length };
  }, [plants]);

  if (!data) return <div className="nv-card p-8 text-center text-sm text-[#757575]">표본이 없습니다. 교배를 시작하세요.</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="nv-card p-4"><div className="text-[11px] font-bold text-[#757575] uppercase">평균 기형도</div><div className="mono-display text-2xl font-bold text-[#e52020] mt-1">{Math.round(data.avgDef * 100)}%</div><div className="text-xs text-[#757575]">min {Math.round(data.minDef * 100)}% · max {Math.round(data.maxDef * 100)}%</div></div>
        <div className="nv-card p-4"><div className="text-[11px] font-bold text-[#757575] uppercase">평균 적합도</div><div className="mono-display text-2xl font-bold text-[#76b900] mt-1">{Math.round(data.avgFit * 100)}%</div><div className="text-xs text-[#757575]">생존·번식 균형</div></div>
        <div className="nv-card p-4"><div className="text-[11px] font-bold text-[#757575] uppercase">보유 세대</div><div className="mono-display text-2xl font-bold mt-1">G{Math.max(...data.genDist)}</div><div className="text-xs text-[#757575]">{data.count}개 · {data.genDist.length} 세대</div></div>
        <div className="nv-card p-4"><div className="text-[11px] font-bold text-[#757575] uppercase">시너지 종류</div><div className="mono-display text-2xl font-bold mt-1">{data.synergyCount.size}</div><div className="text-xs text-[#757575]">발현된 특수 형질</div></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="nv-card p-6">
          <div className="flex items-center gap-2 mb-4"><BarChart3 className="w-4 h-4 text-[#76b900]" /><div className="nv-eyebrow">가장 변이가 큰 유전자 TOP 8</div></div>
          <div className="space-y-2">
            {data.variances.map((v) => (
              <div key={v.key} className="flex items-center gap-2">
                <div className="text-xs font-mono w-36 truncate">{v.key}</div>
                <div className="flex-1 h-2 bg-[#f7f7f7] border border-[#cccccc]" style={{ borderRadius: 2 }}><div className="h-full bg-[#1a1a1a]" style={{ width: `${Math.min(100, v.variance * 400)}%` }} /></div>
                <div className="text-xs font-mono w-12 text-right">{v.variance.toFixed(3)}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="nv-card p-6">
          <div className="flex items-center gap-2 mb-4"><Activity className="w-4 h-4 text-[#76b900]" /><div className="nv-eyebrow">시너지 분포</div></div>
          {data.synergyCount.size === 0 ? <div className="text-xs text-[#757575]">아직 발현된 시너지가 없습니다.</div> : (
            <div className="space-y-2">
              {Array.from(data.synergyCount.entries()).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,c])=> (
                <div key={k} className="flex items-center gap-2"><div className="text-xs flex-1 truncate">{k}</div><div className="text-xs font-mono bg-[#76b900] text-black px-1.5 py-0.5" style={{ borderRadius: 2 }}>{c}</div></div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="nv-card p-6">
        <div className="flex items-center gap-2 mb-4"><GitBranch className="w-4 h-4 text-[#76b900]" /><div className="nv-eyebrow">세대 분포</div></div>
        <div className="flex gap-1 items-end h-16">
          {data.genDist.map((g) => {
            const cnt = plants.filter((p) => p.generation === g).length;
            const h = Math.max(8, (cnt / data.count) * 64);
            return <div key={g} className="flex-1 bg-[#76b900] flex items-end justify-center" style={{ height: h, borderRadius: 2 }}><span className="text-[10px] font-mono text-black pb-1">G{g}</span></div>;
          })}
        </div>
      </div>
    </div>
  );
}
