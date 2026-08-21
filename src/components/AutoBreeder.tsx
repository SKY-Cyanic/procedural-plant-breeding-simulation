import { useState, useEffect, useRef } from 'react';
import { Plant } from '../types';
import { breedPlants, calculateDeformityScore } from '../genetics';
import PlantCanvas from './PlantCanvas';
import { X, Play, Pause, Zap, Activity } from 'lucide-react';

interface AutoBreederProps {
  parent1: Plant;
  parent2: Plant;
  onClose: () => void;
  onComplete: (offspring: Plant[], generations: number) => void;
}

/**
 * Auto-Breeder: continuously breeds two parents for N generations,
 * showing each offspring as it's produced. Selects the most deformed
 * offspring as the next parent to amplify extreme traits.
 */
export function AutoBreeder({ parent1, parent2, onClose, onComplete }: AutoBreederProps) {
  const [maxGenerations, setMaxGenerations] = useState(10);
  const [strategy, setStrategy] = useState<'selective' | 'random' | 'deformity-seek'>('deformity-seek');
  const [running, setRunning] = useState(false);
  const [currentGen, setCurrentGen] = useState(0);
  const [offspring, setOffspring] = useState<Plant[]>([]);
  const [currentPair, setCurrentPair] = useState<[Plant, Plant]>([parent1, parent2]);
  const [latestOffspring, setLatestOffspring] = useState<Plant | null>(null);
  const abortRef = useRef(false);

  useEffect(() => {
    return () => { abortRef.current = true; };
  }, []);

  const run = async () => {
    setRunning(true);
    abortRef.current = false;
    
    let p1 = currentPair[0];
    let p2 = currentPair[1];
    const allOffspring: Plant[] = [...offspring];
    
    for (let gen = currentGen; gen < maxGenerations && !abortRef.current; gen++) {
      const result = breedPlants(p1, p2);
      const newOff = result.offspring;
      allOffspring.push(newOff);
      setLatestOffspring(newOff);
      setOffspring([...allOffspring]);
      setCurrentGen(gen + 1);
      
      // Pick next parent pair based on strategy
      if (strategy === 'deformity-seek') {
        // Always breed the most deformed with the next best
        const sorted = [...allOffspring].sort((a, b) => 
          calculateDeformityScore(b.dna) - calculateDeformityScore(a.dna)
        );
        p1 = sorted[0];
        p2 = sorted.length > 1 ? sorted[1] : (Math.random() < 0.5 ? parent1 : parent2);
      } else if (strategy === 'selective') {
        // Offspring replaces weakest parent
        const s1 = calculateDeformityScore(p1.dna);
        const s2 = calculateDeformityScore(p2.dna);
        if (s1 < s2) p1 = newOff; else p2 = newOff;
      } else {
        // random — offspring breeds with random parent
        p1 = newOff;
        p2 = Math.random() < 0.5 ? parent1 : parent2;
      }
      
      setCurrentPair([p1, p2]);
      
      // Small delay so user can see the animation
      await new Promise(resolve => setTimeout(resolve, 350));
    }
    
    setRunning(false);
  };

  const stop = () => {
    abortRef.current = true;
    setRunning(false);
  };

  const finish = () => {
    onComplete(offspring, currentGen);
    onClose();
  };

  const reset = () => {
    setOffspring([]);
    setCurrentGen(0);
    setLatestOffspring(null);
    setCurrentPair([parent1, parent2]);
    abortRef.current = true;
  };

  const bestDeformity = offspring.reduce(
    (max, p) => Math.max(max, calculateDeformityScore(p.dna)), 
    0
  );

  return (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.85)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
      onClick={(e) => { if (e.target === e.currentTarget && !running) onClose(); }}
    >
      <div 
        style={{
          backgroundColor: '#000000',
          border: '1px solid #5e5e5e',
          borderRadius: 2,
          width: '100%',
          maxWidth: 1100,
          maxHeight: '90vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #5e5e5e',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'relative',
        }}>
          <div className="nv-corner-square" />
          <div>
            <div className="nv-eyebrow" style={{ color: '#76b900', fontSize: 11 }}>
              <Zap style={{ width: 12, height: 12, display: 'inline', verticalAlign: 'middle' }} />
              {' '}AUTO-BREEDER · 자동 교배 실험
            </div>
            <div style={{ color: '#ffffff', fontSize: 20, fontWeight: 700, marginTop: 4 }}>
              연속 교배 시뮬레이션
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={running}
            style={{
              background: 'none',
              border: '1px solid #5e5e5e',
              color: '#ffffff',
              padding: 8,
              borderRadius: 2,
              cursor: running ? 'not-allowed' : 'pointer',
              opacity: running ? 0.5 : 1,
            }}
            aria-label="닫기"
          >
            <X style={{ width: 16, height: 16 }} />
          </button>
        </div>

        <div style={{ 
          padding: 24, 
          display: 'grid', 
          gridTemplateColumns: '1fr 2fr', 
          gap: 24, 
          overflow: 'auto',
          flex: 1,
        }}>
          {/* Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Parents */}
            <div style={{ 
              border: '1px solid #5e5e5e', 
              borderRadius: 2, 
              padding: 12 
            }}>
              <div style={{ fontSize: 10, color: '#76b900', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                부모 개체
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div style={{ backgroundColor: '#1a1a1a', padding: 4, borderRadius: 2 }}>
                  <PlantCanvas plant={currentPair[0]} width={100} height={120} animate={false} thumbnail />
                  <div style={{ fontSize: 9, color: '#ffffff', marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {currentPair[0].name}
                  </div>
                </div>
                <div style={{ backgroundColor: '#1a1a1a', padding: 4, borderRadius: 2 }}>
                  <PlantCanvas plant={currentPair[1]} width={100} height={120} animate={false} thumbnail />
                  <div style={{ fontSize: 9, color: '#ffffff', marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {currentPair[1].name}
                  </div>
                </div>
              </div>
            </div>

            {/* Generations */}
            <div>
              <label style={{ display: 'block', fontSize: 11, color: '#ffffff', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6 }}>
                교배 세대 수
              </label>
              <input
                type="range"
                min={3}
                max={50}
                value={maxGenerations}
                onChange={(e) => setMaxGenerations(parseInt(e.target.value))}
                disabled={running}
                style={{ width: '100%' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#757575', marginTop: 4 }}>
                <span>3</span>
                <span className="mono-display" style={{ color: '#76b900', fontWeight: 700, fontSize: 14 }}>{maxGenerations}</span>
                <span>50</span>
              </div>
            </div>

            {/* Strategy */}
            <div>
              <label style={{ display: 'block', fontSize: 11, color: '#ffffff', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6 }}>
                선택 전략
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {[
                  { id: 'deformity-seek', label: '기형도 추구', desc: '가장 기형인 자손끼리 교배 (최단 시간에 극단적 형태 도달)' },
                  { id: 'selective', label: '선별 교배', desc: '자손이 더 약한 부모를 대체' },
                  { id: 'random', label: '무작위', desc: '자손이 무작위 부모와 교배' },
                ].map(s => (
                  <button
                    key={s.id}
                    onClick={() => !running && setStrategy(s.id as any)}
                    disabled={running}
                    style={{
                      textAlign: 'left',
                      padding: '8px 10px',
                      backgroundColor: strategy === s.id ? '#76b900' : '#1a1a1a',
                      color: strategy === s.id ? '#000000' : '#ffffff',
                      border: `1px solid ${strategy === s.id ? '#76b900' : '#5e5e5e'}`,
                      borderRadius: 2,
                      cursor: running ? 'not-allowed' : 'pointer',
                      opacity: running ? 0.6 : 1,
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 700 }}>{s.label}</div>
                    <div style={{ fontSize: 10, marginTop: 2, opacity: 0.7 }}>{s.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
              {!running && currentGen === 0 && (
                <button onClick={run} className="nv-btn nv-btn-primary" style={{ flex: 1 }}>
                  <Play style={{ width: 14, height: 14 }} />
                  시작
                </button>
              )}
              {!running && currentGen > 0 && currentGen < maxGenerations && (
                <>
                  <button onClick={run} className="nv-btn nv-btn-primary" style={{ flex: 1 }}>
                    <Play style={{ width: 14, height: 14 }} />
                    계속
                  </button>
                  <button onClick={reset} className="nv-btn nv-btn-outline-on-dark">
                    초기화
                  </button>
                </>
              )}
              {running && (
                <button onClick={stop} className="nv-btn nv-btn-primary" style={{ flex: 1, backgroundColor: '#e52020' }}>
                  <Pause style={{ width: 14, height: 14 }} />
                  정지
                </button>
              )}
              {currentGen >= maxGenerations && !running && (
                <button onClick={finish} className="nv-btn nv-btn-primary" style={{ flex: 1 }}>
                  컬렉션에 저장 ({offspring.length}개)
                </button>
              )}
            </div>
          </div>

          {/* Results panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Progress */}
            <div style={{ 
              border: '1px solid #5e5e5e', 
              borderRadius: 2, 
              padding: 12 
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ fontSize: 11, color: '#76b900', fontWeight: 700, textTransform: 'uppercase' }}>
                  진행 상황
                </div>
                <div className="mono-display" style={{ fontSize: 14, color: '#ffffff', fontWeight: 700 }}>
                  {currentGen} / {maxGenerations}
                </div>
              </div>
              <div style={{ 
                height: 4, 
                backgroundColor: '#1a1a1a', 
                borderRadius: 2, 
                overflow: 'hidden',
                border: '1px solid #5e5e5e'
              }}>
                <div style={{
                  height: '100%',
                  width: `${(currentGen / maxGenerations) * 100}%`,
                  backgroundColor: '#76b900',
                  transition: 'width 200ms',
                }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 12 }}>
                <div>
                  <div style={{ fontSize: 10, color: '#757575', textTransform: 'uppercase' }}>자손 수</div>
                  <div className="mono-display" style={{ fontSize: 20, color: '#ffffff', fontWeight: 700 }}>
                    {offspring.length}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: '#757575', textTransform: 'uppercase' }}>최고 세대</div>
                  <div className="mono-display" style={{ fontSize: 20, color: '#76b900', fontWeight: 700 }}>
                    G{Math.max(parent1.generation, parent2.generation) + currentGen}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: '#757575', textTransform: 'uppercase' }}>최고 기형도</div>
                  <div className="mono-display" style={{ fontSize: 20, color: '#e52020', fontWeight: 700 }}>
                    {Math.round(bestDeformity * 100)}%
                  </div>
                </div>
              </div>
            </div>

            {/* Latest offspring */}
            {latestOffspring && (
              <div style={{ 
                border: '1px solid #76b900', 
                borderRadius: 2, 
                padding: 12,
                display: 'flex',
                gap: 12,
                alignItems: 'center',
              }}>
                <div style={{ flexShrink: 0 }}>
                  <PlantCanvas plant={latestOffspring} width={120} height={150} animate />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 10, color: '#76b900', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>
                    <Activity style={{ width: 10, height: 10, display: 'inline', verticalAlign: 'middle' }} />
                    {' '}최신 자손
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#ffffff', marginBottom: 4 }}>
                    {latestOffspring.name}
                  </div>
                  <div className="mono-display" style={{ fontSize: 11, color: '#757575' }}>
                    세대 G{latestOffspring.generation} · 기형도 {Math.round(calculateDeformityScore(latestOffspring.dna) * 100)}%
                  </div>
                </div>
              </div>
            )}

            {/* Offspring grid */}
            <div style={{ 
              border: '1px solid #5e5e5e', 
              borderRadius: 2, 
              padding: 12,
              flex: 1,
              overflow: 'auto',
              minHeight: 200,
            }}>
              <div style={{ fontSize: 11, color: '#76b900', fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>
                생성된 자손 ({offspring.length})
              </div>
              {offspring.length === 0 ? (
                <div style={{ 
                  color: '#5e5e5e', 
                  fontSize: 12, 
                  textAlign: 'center', 
                  padding: 40,
                  border: '1px dashed #5e5e5e',
                  borderRadius: 2,
                }}>
                  교배를 시작하면 자손이 여기 표시됩니다
                </div>
              ) : (
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', 
                  gap: 6 
                }}>
                  {offspring.map(o => (
                    <div key={o.id} style={{ 
                      backgroundColor: '#1a1a1a', 
                      border: '1px solid #5e5e5e',
                      borderRadius: 2,
                      padding: 2,
                      position: 'relative',
                    }}>
                      <PlantCanvas plant={o} width={76} height={90} animate={false} thumbnail />
                      <div className="mono-display" style={{ 
                        fontSize: 9, 
                        color: '#ffffff', 
                        textAlign: 'center',
                        padding: '2px 0',
                      }}>
                        G{o.generation}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
