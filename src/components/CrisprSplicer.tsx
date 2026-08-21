import { useState } from 'react';
import { Plant, DNA } from '../types';
import { CHROMOSOMES } from './ChromosomeMap';
import { checkSynergies } from '../genetics';
import { DNA_KEYS } from '../dna';
import PlantCanvas from './PlantCanvas';
import { Dna, ShieldAlert, Zap, Scissors } from 'lucide-react';
import { useToast } from './Toast';

interface CrisprSplicerProps {
  plants: Plant[];
  onAddPlant: (newPlant: Plant) => void;
}

export default function CrisprSplicer({ plants, onAddPlant }: CrisprSplicerProps) {
  const toast = useToast();
  const [recipientId, setRecipientId] = useState<string>('');
  const [donorId, setDonorId] = useState<string>('');
  const [selectedChrName, setSelectedChrName] = useState<string>('Chr 1');
  const [splicing, setSplicing] = useState<boolean>(false);

  const recipient = plants.find(p => p.id === recipientId) || null;
  const donor = plants.find(p => p.id === donorId) || null;

  const handleSplice = () => {
    if (!recipient || !donor) {
      toast.show('error', '이식 오류', '수혜 식물과 기증 식물을 모두 지정해야 합니다.');
      return;
    }
    if (recipient.id === donor.id) {
      toast.show('error', '이식 오류', '동일한 식물 간 유전자 이식은 불가능합니다.');
      return;
    }

    setSplicing(true);

    setTimeout(() => {
      const selectedChr = CHROMOSOMES.find(c => c.name === selectedChrName);
      if (!selectedChr) return;

      // 1. Copy genes from donor to recipient DNA
      const splicedDna: DNA = { ...recipient.dna };
      selectedChr.genes.forEach(gene => {
        splicedDna[gene] = donor.dna[gene];
      });

      // 2. Add genetic instability mutations
      const mutatedKeys: string[] = [];
      const instabilityMutations = 3 + Math.floor(Math.random() * 4);
      // Pick genes not in the selected chromosome to mutate randomly
      const eligibleKeys = DNA_KEYS.filter(k => !selectedChr.genes.includes(k));
      
      for (let i = 0; i < instabilityMutations; i++) {
        const key = eligibleKeys[Math.floor(Math.random() * eligibleKeys.length)];
        const delta = (Math.random() - 0.5) * 0.45; // significant mutations
        splicedDna[key] = Math.max(0, Math.min(1, splicedDna[key] + delta));
        mutatedKeys.push(key);
      }

      // Slightly increase mutation rate due to gene splicing instability
      splicedDna.mutationRate = Math.min(1, splicedDna.mutationRate + 0.15);

      // 3. Create the spliced plant
      const newPlant: Plant = {
        id: `plant_crispr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: `${recipient.name.split(' (')[0]} [🧬이식체-${selectedChr.label.split(' ')[0]}]`,
        generation: Math.max(recipient.generation, donor.generation) + 1,
        dna: splicedDna,
        parentIds: [recipient.id, donor.id],
        createdAt: Date.now(),
        growthProgress: 0, // Starts growing from seed
        synergies: checkSynergies(splicedDna),
      };

      onAddPlant(newPlant);
      setSplicing(false);
      
      toast.show(
        'success', 
        '🧬 유전자 이식 완료', 
        `기증체의 [${selectedChr.label}] 유전 정보가 수혜체에 표적 주입되었습니다. (부작용 변이: ${mutatedKeys.length}개 유전자)`
      );
    }, 1200);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      <div className="bg-black text-white p-6 border border-[#5e5e5e] mb-8" style={{ borderRadius: '2px' }}>
        <div className="flex items-center gap-2 mb-2">
          <Scissors className="w-5 h-5 text-[#76b900]" />
          <h2 className="text-lg font-bold tracking-tight uppercase font-mono">CRISPR Splicing Laboratory</h2>
        </div>
        <p className="text-xs text-white/60 leading-relaxed">
          표적 유전자 가위 공학실입니다. 기증 식물의 우수한 염색체 유전자 집합을 수혜 식물에 강제로 복사 주입합니다. 
          이식 과정에서 유전적 불안정성이 유도되어 수혜체의 다른 부위에 무작위 2차 변이가 일어날 수 있습니다.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Recipient Slot (왼쪽) */}
        <div className="lg:col-span-4 bg-neutral-950 border border-neutral-800 p-6 flex flex-col justify-between" style={{ borderRadius: '2px' }}>
          <div>
            <div className="text-xs uppercase font-bold tracking-wider text-cyan-400 font-mono mb-4 border-b border-cyan-950 pb-2">
              [Slot A] 수혜 식물 (Recipient / Base)
            </div>
            
            <select
              value={recipientId}
              onChange={(e) => setRecipientId(e.target.value)}
              className="w-full bg-black border border-[#5e5e5e] p-2.5 text-xs text-white mb-6 focus:border-[#76b900] outline-none"
            >
              <option value="">수혜 식물을 선택하세요...</option>
              {plants.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} (G{p.generation})
                </option>
              ))}
            </select>

            {recipient ? (
              <div className="flex flex-col items-center">
                <div className="w-48 h-60 bg-[#0a0a0f] border border-neutral-800 flex items-center justify-center relative overflow-hidden">
                  <PlantCanvas plant={recipient} width={192} height={240} animate={true} thumbnail={true} />
                </div>
                <div className="text-xs font-bold mt-4 text-center">{recipient.name}</div>
                {recipient.synergies && recipient.synergies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2 justify-center">
                    {recipient.synergies.map(s => (
                      <span key={s} className="text-[9px] bg-cyan-950 text-cyan-400 border border-cyan-800 px-1 py-0.5 rounded-sm font-bold">
                        {s.split(' ')[0]}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="border border-dashed border-neutral-800 h-60 flex flex-col items-center justify-center text-xs text-neutral-500">
                수혜 식물을 선택해 주세요.
              </div>
            )}
          </div>
        </div>

        {/* CRISPR Settings (가운데) */}
        <div className="lg:col-span-4 bg-black border border-[#5e5e5e] p-6 flex flex-col justify-between text-white" style={{ borderRadius: '2px' }}>
          <div>
            <div className="text-xs uppercase font-bold tracking-wider text-[#76b900] font-mono mb-4 border-b border-white/20 pb-2">
              Splicing Configuration
            </div>

            <div className="space-y-4">
              <label className="text-xs text-white/70 block">이식할 표적 유전자 그룹 (염색체):</label>
              <div className="grid grid-cols-1 gap-2">
                {CHROMOSOMES.map(chr => (
                  <button
                    key={chr.name}
                    onClick={() => setSelectedChrName(chr.name)}
                    className={`p-3 text-left text-xs font-mono border transition-all flex justify-between items-center ${
                      selectedChrName === chr.name
                        ? 'border-[#76b900] bg-[#76b900]/10 text-[#76b900] font-bold'
                        : 'border-neutral-800 bg-neutral-950 hover:bg-neutral-900 text-white/80'
                    }`}
                    style={{ borderRadius: '2px' }}
                  >
                    <span>{chr.name} - {chr.label}</span>
                    <span className="text-[10px] text-white/40">{chr.genes.length}개 유전자</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/20">
            <button
              onClick={handleSplice}
              disabled={splicing || !recipient || !donor}
              className="w-full py-3 px-4 bg-[#76b900] hover:bg-[#629b00] disabled:bg-neutral-800 disabled:text-neutral-500 disabled:border-transparent text-black text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
              style={{ borderRadius: '2px' }}
            >
              <Scissors className={`w-4 h-4 ${splicing ? 'animate-bounce' : ''}`} />
              {splicing ? '유전자 슬라이싱 진행 중...' : '표적 이식(CRISPR) 실행'}
            </button>
          </div>
        </div>

        {/* Donor Slot (오른쪽) */}
        <div className="lg:col-span-4 bg-neutral-950 border border-neutral-800 p-6 flex flex-col justify-between" style={{ borderRadius: '2px' }}>
          <div>
            <div className="text-xs uppercase font-bold tracking-wider text-pink-400 font-mono mb-4 border-b border-pink-950 pb-2">
              [Slot B] 기증 식물 (Donor / Source)
            </div>

            <select
              value={donorId}
              onChange={(e) => setDonorId(e.target.value)}
              className="w-full bg-black border border-[#5e5e5e] p-2.5 text-xs text-white mb-6 focus:border-[#76b900] outline-none"
            >
              <option value="">기증 식물을 선택하세요...</option>
              {plants.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} (G{p.generation})
                </option>
              ))}
            </select>

            {donor ? (
              <div className="flex flex-col items-center">
                <div className="w-48 h-60 bg-[#0a0a0f] border border-neutral-800 flex items-center justify-center relative overflow-hidden">
                  <PlantCanvas plant={donor} width={192} height={240} animate={true} thumbnail={true} />
                </div>
                <div className="text-xs font-bold mt-4 text-center">{donor.name}</div>
                {donor.synergies && donor.synergies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2 justify-center">
                    {donor.synergies.map(s => (
                      <span key={s} className="text-[9px] bg-pink-950 text-pink-400 border border-pink-800 px-1 py-0.5 rounded-sm font-bold">
                        {s.split(' ')[0]}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="border border-dashed border-neutral-800 h-60 flex flex-col items-center justify-center text-xs text-neutral-500">
                기증 식물을 선택해 주세요.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
