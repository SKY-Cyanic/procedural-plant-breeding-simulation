import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Plant, BreedingResult, EnvironmentalFactors, DNA } from '@/types';
import { createInitialPlant, breedPlants, calculateDeformityScore, checkSynergies } from '@/genetics';
import { DNA_KEYS } from '@/dna';
import { migratePersistedState, createPersistedStateV2 } from '@/migration/migrate';

export interface HistoryEntry {
  id: string;
  timestamp: number;
  parent1Name: string;
  parent2Name: string;
  offspring: Plant;
  mutationCount: number;
  deformityScore: number;
}

interface PlantStoreState {
  plants: Plant[];
  selectedPlant1: Plant | null;
  selectedPlant2: Plant | null;
  lastResult: BreedingResult | null;
  breedCount: number;
  maxGeneration: number;
  history: HistoryEntry[];
  inspectedPlant: Plant | null;
  envFactors: EnvironmentalFactors;
  windSpeed: number;
  unlockedCodexIds: string[];

  // actions
  setPlants: (plants: Plant[] | ((prev: Plant[]) => Plant[])) => void;
  setSelectedPlant1: (p: Plant | null) => void;
  setSelectedPlant2: (p: Plant | null) => void;
  setInspectedPlant: (p: Plant | null) => void;
  setEnvFactors: (f: EnvironmentalFactors) => void;
  setWindSpeed: (v: number) => void;
  setUnlockedCodexIds: (ids: string[]) => void;
  addUnlockedCodexIds: (ids: string[]) => void;

  selectPlant: (plant: Plant) => { error?: string };
  breed: () => BreedingResult | null;
  massBreed: () => BreedingResult | null;
  generateRandom: () => void;
  deletePlant: (id: string) => void;
  mutatePlant: (plant: Plant) => Plant;
  cloneCodexSeed: (presetDna: DNA, name: string) => Plant;
  addPlant: (plant: Plant) => void;
  addPlants: (plants: Plant[]) => void;
  toggleLockGene: (plantId: string, geneKey: string) => { error?: string };
  dnaEdited: (plant: Plant, newDna: DNA) => Plant;
  exportState: () => string;
  importState: (json: string) => { ok: boolean; warnings?: string[]; error?: string };
  tickGrowth: () => void;
}

function initialPlants(): Plant[] {
  const p1 = createInitialPlant(0, 12345);
  p1.name = '원형체 α (PROTOTYPE ALPHA)';
  p1.growthProgress = 1.0;
  const p2 = createInitialPlant(0, 67890);
  p2.name = '원형체 β (PROTOTYPE BETA)';
  p2.growthProgress = 1.0;
  return [p1, p2];
}

export const usePlantStore = create<PlantStoreState>()(
  persist(
    (set, get) => ({
      plants: initialPlants(),
      selectedPlant1: null,
      selectedPlant2: null,
      lastResult: null,
      breedCount: 0,
      maxGeneration: 0,
      history: [],
      inspectedPlant: null,
      envFactors: { light: 0.5, moisture: 0.5, radiation: 0.1, toxicity: 0.1 },
      windSpeed: 0.25,
      unlockedCodexIds: [],

      setPlants: (plants) =>
        set((s) => ({
          plants: typeof plants === 'function' ? (plants as (prev: Plant[]) => Plant[])(s.plants) : plants,
        })),
      setSelectedPlant1: (p) => set({ selectedPlant1: p }),
      setSelectedPlant2: (p) => set({ selectedPlant2: p }),
      setInspectedPlant: (p) => set({ inspectedPlant: p }),
      setEnvFactors: (f) => set({ envFactors: f }),
      setWindSpeed: (v) => set({ windSpeed: v }),
      setUnlockedCodexIds: (ids) => set({ unlockedCodexIds: ids }),
      addUnlockedCodexIds: (ids) =>
        set((s) => ({ unlockedCodexIds: Array.from(new Set([...s.unlockedCodexIds, ...ids])) })),

      selectPlant: (plant) => {
        if (plant.isDead) return { error: '고사한 식물은 교배실로 소환할 수 없습니다' };
        const { selectedPlant1, selectedPlant2 } = get();
        if (selectedPlant1?.id === plant.id) {
          set({ selectedPlant1: null });
          return {};
        }
        if (selectedPlant2?.id === plant.id) {
          set({ selectedPlant2: null });
          return {};
        }
        if (!selectedPlant1) {
          set({ selectedPlant1: plant });
          return {};
        }
        if (!selectedPlant2) {
          set({ selectedPlant2: plant });
          return {};
        }
        set({ selectedPlant1: plant });
        return {};
      },

      breed: () => {
        const { selectedPlant1, selectedPlant2, envFactors } = get();
        if (!selectedPlant1 || !selectedPlant2) return null;
        if (selectedPlant1.id === selectedPlant2.id) return null;
        if (selectedPlant1.isDead || selectedPlant2.isDead) return null;

        const result = breedPlants(selectedPlant1, selectedPlant2);

        if (envFactors.radiation > 0.15) {
          const radiationIntensity = envFactors.radiation;
          const extraMutations = Math.floor(radiationIntensity * 15);
          const mutatedDna = { ...result.offspring.dna };
          for (let i = 0; i < extraMutations; i++) {
            const key = DNA_KEYS[Math.floor(Math.random() * DNA_KEYS.length)];
            const delta = (Math.random() - 0.5) * 0.5 * (1 + radiationIntensity);
            mutatedDna[key] = Math.max(0, Math.min(1, mutatedDna[key] + delta));
            if (!result.mutations.includes(key)) result.mutations.push(key);
          }
          result.offspring.dna = mutatedDna;
          result.offspring.name = result.offspring.name + ' (방사능 유도)';
        }

        result.offspring.growthProgress = 0;

        const entry: HistoryEntry = {
          id: `h_${Date.now()}`,
          timestamp: Date.now(),
          parent1Name: selectedPlant1.name,
          parent2Name: selectedPlant2.name,
          offspring: result.offspring,
          mutationCount: result.mutations.length,
          deformityScore: calculateDeformityScore(result.offspring.dna),
        };

        set((s) => ({
          plants: [...s.plants, result.offspring],
          lastResult: result,
          breedCount: s.breedCount + 1,
          maxGeneration: Math.max(s.maxGeneration, result.offspring.generation),
          history: [entry, ...s.history].slice(0, 50),
          selectedPlant1: result.offspring,
          selectedPlant2: null,
        }));
        return result;
      },

      massBreed: () => {
        const { plants, envFactors } = get();
        const alivePlants = plants.filter((p) => !p.isDead);
        if (alivePlants.length < 2) return null;

        const newPlants: Plant[] = [];
        const newHistory: HistoryEntry[] = [];
        let last: BreedingResult | null = null;

        for (let i = 0; i < 5; i++) {
          const idx1 = Math.floor(Math.random() * alivePlants.length);
          let idx2 = Math.floor(Math.random() * alivePlants.length);
          let attempts = 0;
          while (idx2 === idx1 && attempts < 5) {
            idx2 = Math.floor(Math.random() * alivePlants.length);
            attempts++;
          }
          if (idx2 === idx1) continue;

          const result = breedPlants(alivePlants[idx1], alivePlants[idx2]);

          if (envFactors.radiation > 0.2) {
            const extraMutations = Math.floor(envFactors.radiation * 8);
            const mutatedDna = { ...result.offspring.dna };
            for (let m = 0; m < extraMutations; m++) {
              const key = DNA_KEYS[Math.floor(Math.random() * DNA_KEYS.length)];
              const delta = (Math.random() - 0.5) * 0.4;
              mutatedDna[key] = Math.max(0, Math.min(1, mutatedDna[key] + delta));
              if (!result.mutations.includes(key)) result.mutations.push(key);
            }
            result.offspring.dna = mutatedDna;
          }

          result.offspring.growthProgress = 0;
          newPlants.push(result.offspring);
          last = result;

          newHistory.push({
            id: `h_${Date.now()}_${i}`,
            timestamp: Date.now(),
            parent1Name: alivePlants[idx1].name,
            parent2Name: alivePlants[idx2].name,
            offspring: result.offspring,
            mutationCount: result.mutations.length,
            deformityScore: calculateDeformityScore(result.offspring.dna),
          });
        }

        set((s) => ({
          plants: [...s.plants, ...newPlants],
          lastResult: last ?? s.lastResult,
          breedCount: s.breedCount + 5,
          maxGeneration: last ? Math.max(s.maxGeneration, last.offspring.generation) : s.maxGeneration,
          history: [...newHistory, ...s.history].slice(0, 50),
        }));
        return last;
      },

      generateRandom: () => {
        const { plants } = get();
        const newPlant = createInitialPlant(0);
        newPlant.growthProgress = 0;
        set({ plants: [...plants, newPlant] });
      },

      deletePlant: (id) =>
        set((s) => ({
          plants: s.plants.filter((p) => p.id !== id),
          selectedPlant1: s.selectedPlant1?.id === id ? null : s.selectedPlant1,
          selectedPlant2: s.selectedPlant2?.id === id ? null : s.selectedPlant2,
          inspectedPlant: s.inspectedPlant?.id === id ? null : s.inspectedPlant,
        })),

      mutatePlant: (plant) => {
        if (plant.isDead) return plant;
        const mutatedDna: DNA = { ...plant.dna };
        const numMutations = 10 + Math.floor(Math.random() * 20);
        for (let i = 0; i < numMutations; i++) {
          const key = DNA_KEYS[Math.floor(Math.random() * DNA_KEYS.length)];
          const delta = (Math.random() - 0.5) * 0.6;
          mutatedDna[key] = Math.max(0, Math.min(1, mutatedDna[key] + delta));
        }
        mutatedDna.mutationRate = Math.min(1, mutatedDna.mutationRate + 0.1);

        const newPlant: Plant = {
          ...plant,
          id: `plant_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          name: `${plant.name} (돌연변이)`,
          generation: plant.generation + 1,
          dna: mutatedDna,
          parentIds: [plant.id, null],
          createdAt: Date.now(),
          growthProgress: 0,
        };
        set((s) => ({
          plants: [...s.plants, newPlant],
          maxGeneration: Math.max(s.maxGeneration, newPlant.generation),
          breedCount: s.breedCount + 1,
        }));
        return newPlant;
      },

      cloneCodexSeed: (presetDna, name) => {
        const cloned: Plant = {
          id: `plant_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          name: `${name.split(' (')[0]} (클론)`,
          generation: 0,
          dna: presetDna,
          parentIds: [null, null],
          createdAt: Date.now(),
          growthProgress: 0,
          notes: '도감 복제 장치로 재합성된 개체입니다.',
          synergies: checkSynergies(presetDna),
        };
        set((s) => ({ plants: [...s.plants, cloned] }));
        return cloned;
      },

      addPlant: (plant) => set((s) => ({ plants: [...s.plants, plant] })),
      addPlants: (newPlants) => set((s) => ({ plants: [...s.plants, ...newPlants] })),

      toggleLockGene: (plantId, geneKey) => {
        const { plants, inspectedPlant } = get();
        const target = plants.find((p) => p.id === plantId);
        const currentLocks = target?.lockedGenes || [];
        if (!currentLocks.includes(geneKey) && currentLocks.length >= 2) {
          return { error: '한 개체당 최대 2개의 유전자만 고정(Lock)할 수 있습니다.' };
        }
        set((s) => ({
          plants: s.plants.map((p) => {
            if (p.id !== plantId) return p;
            const locks = p.lockedGenes || [];
            if (locks.includes(geneKey)) return { ...p, lockedGenes: locks.filter((k) => k !== geneKey) };
            return { ...p, lockedGenes: [...locks, geneKey] };
          }),
          inspectedPlant:
            s.inspectedPlant?.id === plantId
              ? (() => {
                  const locks = s.inspectedPlant.lockedGenes || [];
                  if (locks.includes(geneKey)) return { ...s.inspectedPlant, lockedGenes: locks.filter((k) => k !== geneKey) };
                  if (locks.length >= 2) return s.inspectedPlant;
                  return { ...s.inspectedPlant, lockedGenes: [...locks, geneKey] };
                })()
              : s.inspectedPlant,
        }));
        return {};
      },

      dnaEdited: (plant, newDna) => {
        const edited: Plant = {
          ...plant,
          id: `plant_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          name: `${plant.name.split(' [편집]')[0]} [편집]`,
          dna: newDna,
          generation: plant.generation + 1,
          parentIds: [plant.id, null],
          createdAt: Date.now(),
          synergies: checkSynergies(newDna),
        };
        set((s) => ({
          plants: [...s.plants, edited],
          maxGeneration: Math.max(s.maxGeneration, edited.generation),
          inspectedPlant: edited,
        }));
        return edited;
      },

      exportState: () => {
        const s = get();
        return JSON.stringify(
          createPersistedStateV2({
            plants: s.plants,
            breedCount: s.breedCount,
            maxGeneration: s.maxGeneration,
            unlockedCodexIds: s.unlockedCodexIds,
            envFactors: s.envFactors,
            windSpeed: s.windSpeed,
          }),
          null,
          2
        );
      },

      importState: (json) => {
        try {
          const parsed = JSON.parse(json);
          const res = migratePersistedState(parsed);
          set({
            plants: res.plants.length ? res.plants : get().plants,
            breedCount: res.breedCount,
            maxGeneration: res.maxGeneration,
            unlockedCodexIds: res.unlockedCodexIds.length ? res.unlockedCodexIds : get().unlockedCodexIds,
          });
          // sync inspected if exists
          const insp = get().inspectedPlant;
          if (insp) {
            const cur = res.plants.find((p) => p.id === insp.id);
            if (cur) set({ inspectedPlant: cur });
          }
          return { ok: true, warnings: res.warnings };
        } catch (e) {
          return { ok: false, error: String(e) };
        }
      },

      tickGrowth: () =>
        set((s) => ({
          plants: s.plants.map((p) => {
            if (p.growthProgress !== undefined && p.growthProgress < 1.0 && !p.isDead) {
              return { ...p, growthProgress: Math.min(1.0, p.growthProgress + 0.05) };
            }
            return p;
          }),
        })),
    }),
    {
      name: 'mutagen-store-v2',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        plants: s.plants,
        breedCount: s.breedCount,
        maxGeneration: s.maxGeneration,
        history: s.history,
        unlockedCodexIds: s.unlockedCodexIds,
        envFactors: s.envFactors,
        windSpeed: s.windSpeed,
      }),
      // Migration for zustand persist rehydration
      migrate: (persisted: unknown, _version) => {
        const res = migratePersistedState(persisted as unknown);
        if (res.plants.length) return { plants: res.plants, breedCount: res.breedCount, maxGeneration: res.maxGeneration, unlockedCodexIds: res.unlockedCodexIds } as never;
        return persisted as never;
      },
      version: 2,
      onRehydrateStorage: () => (state, error) => {
        if (error) console.warn('[store] rehydrate error', error);
        if (state && state.plants.length === 0) {
          state.plants = initialPlants();
        }
      },
    }
  )
);
