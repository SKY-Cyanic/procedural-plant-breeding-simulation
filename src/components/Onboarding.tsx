import { useEffect, useState } from 'react';
import { X, FlaskConical, Dna, Microscope, Trophy } from 'lucide-react';

const STORAGE_KEY = 'mutagen_onboarding_dismissed';

const STEPS = [
  { icon: FlaskConical, title: '1. 두 부모를 고르세요', desc: '컬렉션에서 두 개체를 클릭하면 교배 실험대 슬롯 A/B에 장착됩니다.' },
  { icon: Dna, title: '2. 교배하고 돌연변이를 관찰하세요', desc: '교배 실행 시 120개 DNA 중 일부가 돌연변이하고, 기형도·시너지가 새로 계산됩니다.' },
  { icon: Microscope, title: '3. DNA 분석과 편집', desc: '분석 워크스페이스에서 지도를 보고, 고정(Lock)·편집으로 원하는 형질을 보존하세요.' },
  { icon: Trophy, title: '4. 도감과 도전과제', desc: '희귀 조건을 달성하면 Bio-Codex와 도전과제가 해금됩니다. 프리셋 클론으로 시작해도 좋아요.' },
];

export default function Onboarding() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setOpen(true);
    } catch { setOpen(true); }
  }, []);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
      <div className="relative bg-white border border-[#cccccc] max-w-lg w-full p-6 md:p-8" style={{ borderRadius: 2 }}>
        <div className="nv-corner-square" />
        <button onClick={() => setOpen(false)} className="absolute top-3 right-3 p-1 text-[#757575] hover:text-black" aria-label="닫기"><X className="w-4 h-4" /></button>
        <div className="nv-eyebrow mb-2">QUICK START</div>
        <h2 className="text-xl font-bold mb-6">MUTAGEN 실험실 사용법</h2>
        <div className="space-y-4 mb-6">
          {STEPS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex gap-3">
              <div className="w-8 h-8 bg-[#76b900] flex items-center justify-center flex-shrink-0" style={{ borderRadius: 2 }}><Icon className="w-4 h-4 text-black" /></div>
              <div><div className="text-sm font-bold">{title}</div><div className="text-xs text-[#757575] mt-1 leading-relaxed">{desc}</div></div>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={() => { localStorage.setItem(STORAGE_KEY, '1'); setOpen(false); }} className="nv-btn nv-btn-primary flex-1">시작하기</button>
          <button onClick={() => setOpen(false)} className="nv-btn nv-btn-outline flex-1">나중에 보기</button>
        </div>
      </div>
    </div>
  );
}
