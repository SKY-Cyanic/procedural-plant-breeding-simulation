import { History, ChevronRight } from 'lucide-react';
import PlantCanvas from '@/components/PlantCanvas';
import { usePlantStore } from '@/stores/usePlantStore';
import { Plant } from '@/types';

export default function HistoryView({ onInspect }: { onInspect: (p: Plant) => void }) {
  const history = usePlantStore((s) => s.history);
  return (
    <div className="nv-section space-y-12">
      <div className="border-b border-[#cccccc] pb-6">
        <div className="nv-eyebrow mb-2">BREEDING HISTORY</div>
        <h2 className="text-2xl font-bold">교배 기록</h2>
        <p className="text-sm text-[#757575] mt-2">최근 {history.length}건의 교배 실험</p>
      </div>
      {history.length === 0 ? (
        <div className="nv-card p-16 text-center">
          <History className="w-12 h-12 text-[#898989] mx-auto mb-4" />
          <div className="text-lg font-bold mb-2">기록이 없습니다</div>
          <div className="text-sm text-[#757575]">첫 교배를 수행하세요.</div>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((entry) => (
            <div key={entry.id} onClick={() => onInspect(entry.offspring)} className="nv-card p-4 cursor-pointer hover:border-[#76b900] transition-colors flex items-center gap-4">
              <div className="nv-corner-square" />
              <div className="w-16 h-16 bg-[#f7f7f7] flex-shrink-0 flex items-center justify-center" style={{ borderRadius: '2px' }}>
                <PlantCanvas plant={entry.offspring} width={60} height={60} animate={false} thumbnail />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1"><span className="mono-display text-[11px] font-bold text-[#76b900]">G{entry.offspring.generation}</span><span className="text-sm font-bold truncate">{entry.offspring.name}</span></div>
                <div className="text-xs text-[#757575] truncate">{entry.parent1Name} × {entry.parent2Name}</div>
              </div>
              <div className="flex items-center gap-4 flex-shrink-0">
                <div className="text-right"><div className="text-[10px] uppercase font-bold text-[#757575]">돌연변이</div><div className="mono-display text-sm font-bold text-[#df6500]">{entry.mutationCount}</div></div>
                <div className="text-right"><div className="text-[10px] uppercase font-bold text-[#757575]">기형도</div><div className="mono-display text-sm font-bold text-[#e52020]">{Math.round(entry.deformityScore * 100)}%</div></div>
                <div className="text-right"><div className="text-[10px] uppercase font-bold text-[#757575]">시각</div><div className="mono-display text-[11px] text-[#1a1a1a]">{new Date(entry.timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}</div></div>
                <ChevronRight className="w-4 h-4 text-[#898989]" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
