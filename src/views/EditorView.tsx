import { Plant } from '@/types';
import PlantCanvas from '@/components/PlantCanvas';
import GeneEditor from '@/components/GeneEditor';
import { usePlantStore } from '@/stores/usePlantStore';

export default function EditorView() {
  const plants = usePlantStore((s) => s.plants);
  const inspected = usePlantStore((s) => s.inspectedPlant);
  const setInspected = usePlantStore((s) => s.setInspectedPlant);
  const dnaEdited = usePlantStore((s) => s.dnaEdited);
  const target = inspected || plants[plants.length - 1];

  return (
    <div className="nv-section space-y-12">
      <div className="border-b border-[#cccccc] pb-6">
        <div className="nv-eyebrow mb-2">GENE EDITOR</div>
        <h2 className="text-2xl font-bold">유전자 편집기</h2>
        <p className="text-sm text-[#757575] mt-2">개별 DNA 파라미터를 직접 조정하고 새 변종을 생성합니다.</p>
      </div>
      {!target ? (
        <div className="nv-card p-16 text-center"><div className="text-lg font-bold mb-2">편집할 표본을 선택하세요</div></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-4">
            <div className="nv-card p-6">
              <div className="nv-corner-square" />
              <div className="nv-eyebrow mb-3">TARGET</div>
              <h3 className="text-lg font-bold mb-1">{target.name}</h3>
              <div className="text-xs text-[#757575] mb-4 mono-display">세대 G{target.generation}</div>
              <div className="flex justify-center bg-[#f7f7f7] p-4" style={{ margin: '0 -24px' }}>
                <PlantCanvas plant={target} width={240} height={320} animate />
              </div>
            </div>
            <div className="nv-card p-6">
              <div className="nv-corner-square" />
              <div className="nv-eyebrow mb-3">편집할 표본 선택</div>
              <select value={target.id} onChange={(e) => { const p = plants.find((p) => p.id === e.target.value); if (p) setInspected(p); }} className="nv-input w-full">
                {plants.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="lg:col-span-8">
            <GeneEditor dna={target.dna} onChange={(newDna) => { setInspected({ ...target, dna: newDna, id: target.id + '_editing', _isEditing: true } as unknown as Plant); }} onSave={() => { const base = plants.find((p) => p.id === target.id.replace('_editing', '')) || target; dnaEdited(base, target.dna); }} />
          </div>
        </div>
      )}
    </div>
  );
}
