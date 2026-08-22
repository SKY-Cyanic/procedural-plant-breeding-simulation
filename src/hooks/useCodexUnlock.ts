import { useEffect, useCallback } from 'react';
import { usePlantStore } from '@/stores/usePlantStore';
import { useToast } from '@/components/Toast';
import { CODEX_PRESETS } from '@/components/CodexView';
import { Plant } from '@/types';

export function useCodexUnlock() {
  const plants = usePlantStore((s) => s.plants);
  const unlockedCodexIds = usePlantStore((s) => s.unlockedCodexIds);
  const addUnlocked = usePlantStore((s) => s.addUnlockedCodexIds);
  const toast = useToast();

  const checkCodexUnlock = useCallback(
    (plant: Plant) => {
      const newlyUnlocked: string[] = [];
      for (const preset of CODEX_PRESETS) {
        if (!unlockedCodexIds.includes(preset.id) && preset.check(plant.dna)) {
          newlyUnlocked.push(preset.id);
        }
      }
      if (newlyUnlocked.length) {
        addUnlocked(newlyUnlocked);
        for (const id of newlyUnlocked) {
          const preset = CODEX_PRESETS.find((p) => p.id === id);
          toast.show('success', '🧬 도감 변이 해금!', `[${preset?.name}] 조건 충족! 신규 챔버 도감이 기록되었습니다.`);
        }
      }
    },
    [unlockedCodexIds, addUnlocked, toast]
  );

  useEffect(() => {
    for (const plant of plants) {
      if (!plant.isDead) checkCodexUnlock(plant);
    }
  }, [plants, checkCodexUnlock]);
}
