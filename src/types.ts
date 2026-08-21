export interface Plant {
  id: string;
  name: string;
  generation: number;
  dna: DNA;
  parentIds: [string | null, string | null];
  createdAt: number;
  thumbnail?: string;
  /** 즐겨찾기 여부. localStorage에 id 목록으로 저장. */
  favorite?: boolean;
  /** 사용자 메모. */
  notes?: string;
  growthProgress?: number;
  stressLevel?: number;
  isDead?: boolean;
  /** 특수 유전 시너지 태그 목록 */
  synergies?: string[];
  /** 잠금 상태의 유전자 키 목록 */
  lockedGenes?: string[];
}

export interface DNA {
  // === STEM (줄기) - 20 genes ===
  stemHeight: number;           // 0-1: 줄기 총 높이
  stemBaseWidth: number;        // 0-1: 줄기 밑동 굵기
  stemTaper: number;            // 0-1: 위로 갈수록 가늘어지는 정도
  stemTwist: number;            // 0-1: 줄기 비틀림 정도
  stemSegments: number;         // 0-1: 줄기 세그먼트 수
  stemElasticity: number;       // 0-1: 줄기 탄성/휘어짐
  stemWaviness: number;         // 0-1: 줄기 파동 정도
  stemThicknessVar: number;     // 0-1: 줄기 두께 변동
  stemBarkTexture: number;      // 0-1: 껍질 질감
  stemColorR: number;           // 0-1: 줄기 R
  stemColorG: number;           // 0-1: 줄기 G
  stemColorB: number;           // 0-1: 줄기 B
  stemNodeSpacing: number;      // 0-1: 마디 간격
  stemNodeSwelling: number;     // 0-1: 마디 부푼 정도
  stemHollow: number;            // 0-1: 속이 빈 정도
  stemSpineDensity: number;     // 0-1: 가시 밀도
  stemSpineLength: number;      // 0-1: 가시 길이
  stemSegmentCurve: number;     // 0-1: 세그먼트 곡률
  stemGravityBend: number;      // 0-1: 중력에 의한 휘어짐
  stemAerialRoot: number;       // 0-1: 공기뿌리 발생

  // === BRANCH (가지) - 20 genes ===
  branchCount: number;          // 0-1: 가지 수
  branchAngle: number;          // 0-1: 가지가 뻗어나가는 각도
  branchDepth: number;          // 0-1: 가지 분기 깊이 (프랙탈)
  branchLengthRatio: number;    // 0-1: 하위 가지 길이 비율
  branchThicknessRatio: number; // 0-1: 하위 가지 두께 비율
  branchSymmetry: number;       // 0-1: 좌우 대칭성 (0=비대칭)
  branchUpwardBias: number;     // 0-1: 위로 향하는 경향
  branchDroop: number;          // 0-1: 아래로 처지는 정도
  branchSpiral: number;         // 0-1: 나선형 배열
  branchAlternate: number;      // 0-1: 어긋나기/마주나기
  branchClustering: number;     // 0-1: 가지 뭉침 정도
  branchRegrowth: number;       // 0-1: 재생장 능력
  branchForkAngle: number;      // 0-1: 분기 각도
  branchForkRatio: number;      // 0-1: 분기 시 길이 비율
  branchBackbone: number;       // 0-1: 중심 줄기 강도
  branchLateral: number;        // 0-1: 측면 가지 발달
  branchTerminal: number;       // 0-1: 끝 가지 발달
  branchSuckering: number;      // 0-1: 새순 발생
  branchDieback: number;        // 0-1: 고사 정도
  branchCorkiness: number;      // 0-1: 코르크질 형성

  // === LEAF (잎) - 25 genes ===
  leafSize: number;             // 0-1: 잎 크기
  leafShape: number;            // 0-1: 잎 모양 (0=길쭉, 1=둥근)
  leafTipPoint: number;         // 0-1: 잎 끝 뾰족함
  leafBaseShape: number;        // 0-1: 잎 밑동 모양
  leafMargin: number;           // 0-1: 잎 가장자리 (0=매끈, 1=톱니)
  leafTeethSize: number;        // 0-1: 톱니 크기
  leafTeethSharpness: number;   // 0-1: 톱니 날카로움
  leafVeinPattern: number;      // 0-1: 잎맥 패턴
  leafVeinProminence: number;   // 0-1: 잎맥 돌출 정도
  leafSurface: number;          // 0-1: 표면 질감
  leafColorR: number;           // 0-1: 잎 R
  leafColorG: number;           // 0-1: 잎 G
  leafColorB: number;           // 0-1: 잎 B
  leafChlorophyll: number;      // 0-1: 엽록체 짙음
  leafOpacity: number;          // 0-1: 잎 투명도
  leafArrangement: number;      // 0-1: 잎 배열
  leafDensity: number;          // 0-1: 잎 밀도
  leafFolding: number;          // 0-1: 잎 접힘
  leafWaxiness: number;         // 0-1: 왁스질
  leafHairs: number;            // 0-1: 털 밀도
  leafTendril: number;          // 0-1: 덩굴손
  leafFractalDepth: number;     // 0-1: 프랙탈 분할 깊이
  leafFractalAngle: number;     // 0-1: 프랙탈 각도
  leafLobing: number;           // 0-1: 열편 정도
  leafLobeDepth: number;        // 0-1: 열편 깊이
  leafFleshy: number;           // 0-1: 다육질

  // === FLOWER (꽃) - 20 genes ===
  flowerPresence: number;       // 0-1: 꽃 존재 여부
  flowerSize: number;           // 0-1: 꽃 크기
  flowerPetalCount: number;     // 0-1: 꽃잎 수
  flowerPetalShape: number;     // 0-1: 꽃잎 모양
  flowerPetalLength: number;    // 0-1: 꽃잎 길이
  flowerPetalWidth: number;     // 0-1: 꽃잎 너비
  flowerPetalCurve: number;     // 0-1: 꽃잎 곡률
  flowerPetalTwist: number;     // 0-1: 꽃잎 비틀림
  flowerSymmetry: number;       // 0-1: 방사/양칭 대칭
  flowerColorR: number;         // 0-1: 꽃 R
  flowerColorG: number;         // 0-1: 꽃 G
  flowerColorB: number;         // 0-1: 꽃 B
  flowerCenterSize: number;     // 0-1: 꽃술/꽃밥대 크기
  flowerCenterColorR: number;   // 0-1: 중심 R
  flowerCenterColorG: number;   // 0-1: 중심 G
  flowerCenterColorB: number;   // 0-1: 중심 B
  flowerTeeth: number;          // 0-1: 꽃잎에 이빨
  flowerTeethSize: number;      // 0-1: 이빨 크기
  flowerNectarSpur: number;     // 0-1: 꿀받이 돌출
  flowerStench: number;         // 0-1: 악취 지수 (시각적 표현)

  // === ROOT (뿌리) - 10 genes ===
  rootDepth: number;            // 0-1: 뿌리 깊이
  rootSpread: number;           // 0-1: 뿌리 퍼짐
  rootBranching: number;        // 0-1: 뿌리 분기
  rootThickness: number;        // 0-1: 뿌리 굵기
  rootHairDensity: number;      // 0-1: 근모 밀도
  rootNodules: number;          // 0-1: 뿌리 혹
  rootColorR: number;           // 0-1: 뿌리 R
  rootColorG: number;           // 0-1: 뿌리 G
  rootColorB: number;           // 0-1: 뿌리 B
  rootAerial: number;           // 0-1: 공중뿌리

  // === DEFORMITY / MUTATION (기형/돌연변이) - 15 genes ===
  mutationRate: number;         // 0-1: 돌연변이율
  asymmetry: number;            // 0-1: 비대칭성
  hypertrophy: number;          // 0-1: 비대성 (특정 부위 비대)
  atrophy: number;              // 0-1: 위축성
  fasciation: number;           // 0-1: 편화 (띠화)
  proliferation: number;        // 0-1: 과다생식
  variegation: number;          // 0-1: 반점/줄무늬
  tumorGrowth: number;          // 0-1: 종양성 성장
  parasiticTendency: number;    // 0-1: 기생적 성향
  bioluminescence: number;      // 0-1: 생체 발광
  crystalFormation: number;     // 0-1: 결정 형성
  slimeProduction: number;      // 0-1: 점액 생성
  eyeFormation: number;         // 0-1: 눈 모양 형성
  mouthFormation: number;       // 0-1: 입 모양 형성
  brainLike: number;            // 0-1: 뇌수 같은 주름

  // === GROWTH PATTERN (성장 패턴) - 10 genes ===
  growthSpeed: number;          // 0-1: 성장 속도
  apicalDominance: number;      // 0-1: 정상 우세
  phototropism: number;         // 0-1: 광성
  gravitropism: number;         // 0-1: 중력성
  thigmotropism: number;        // 0-1: 접촉성
  circadianRhythm: number;      // 0-1: 주기성
  dormancy: number;             // 0-1: 휴면성
  senescence: number;           // 0-1: 노화 속도
  regeneration: number;         // 0-1: 재생 능력
  longevity: number;            // 0-1: 수명
}

export type DnaKey = keyof DNA;

export interface EvolutionNode {
  plant: Plant;
  children: EvolutionNode[];
  x: number;
  y: number;
}

export interface BreedingResult {
  offspring: Plant;
  mutations: DnaKey[];
  dominantGenes: DnaKey[];
  recessiveGenes: DnaKey[];
}

export interface EnvironmentalFactors {
  light: number;
  moisture: number;
  radiation: number;
  toxicity: number;
}

export interface CodexEntry {
  id: string;
  name: string;
  description: string;
  condition: string;
  isUnlocked: boolean;
  unlockedAt?: number;
  presetDna: Partial<DNA>;
}
