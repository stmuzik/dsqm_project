import type {
  Lot, CausalDriver, ActionItem, DataSourceHealth, ModelInfo,
  KeyMappingIssue, TrainingHistory, AuditLogEntry, FeatureImportance,
  RiskTrendPoint, TimelineEvent, SavedScenario,
} from "./types"

const drivers = [
  "Filter degradation",
  "High ambient temperature",
  "Lot variability",
  "Chemical concentration drift",
  "Equipment downtime",
  "Humidity fluctuation",
  "Raw material batch change",
  "Operator shift change",
]

const products = ["HF-999", "HF-800", "HF-750", "HF-650", "HF-500"]
const lines = ["Line A", "Line B", "Line C", "Line D"]
const plants = ["P1", "P2", "P3"]
const owners = ["김민수", "이지은", "박상호", "최수연", "정현우"]

// Deterministic seeded PRNG (mulberry32) to avoid hydration mismatches
function createSeededRandom(seed: number) {
  let s = seed
  return () => {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const seededRandom = createSeededRandom(42)

function randomBetween(min: number, max: number) {
  return Math.round((seededRandom() * (max - min) + min) * 100) / 100
}

function randomDate(start: Date, end: Date) {
  return new Date(start.getTime() + seededRandom() * (end.getTime() - start.getTime()))
    .toISOString()
    .split("T")[0]
}

function riskScoreToLevel(score: number): "low" | "medium" | "high" {
  if (score >= 70) return "high"
  if (score >= 40) return "medium"
  return "low"
}

function generateLots(): Lot[] {
  const lots: Lot[] = []

  // Narrative lot: current 8%, predicted 22%, high risk
  lots.push({
    lotId: "LOT-2025-001",
    productName: "HF-999",
    line: "Line A",
    plant: "P1",
    startDate: "2025-11-01",
    endDate: "2025-11-15",
    updatedAt: "2025-11-14",
    currentDefectRate: 8.0,
    predictedDefectRate: 22.0,
    riskScore: 88,
    riskLevel: "high",
    keyDriver: "Filter degradation",
    status: "action_required",
    parameters: {
      filterUsage: 90,      // Very high - main problem
      ambientTemp: 28,      // Above optimal (23°C)
      lotVariability: 7,    // High variability
      chemicalDrift: 4,     // Moderate drift
      humidity: 55,         // Slightly off optimal (45%)
      equipmentMtbf: 85,    // Acceptable but could improve
    },
  })

  for (let i = 2; i <= 30; i++) {
    const riskScore = Math.round(seededRandom() * 100)
    const riskLevel = riskScoreToLevel(riskScore)
    const currentDefect = randomBetween(0.5, 12)
    const predictedDefect =
      riskLevel === "high"
        ? randomBetween(15, 30)
        : riskLevel === "medium"
          ? randomBetween(5, 15)
          : randomBetween(0.5, 5)
    const statuses: Lot["status"][] =
      riskLevel === "high"
        ? ["action_required", "monitoring"]
        : riskLevel === "medium"
          ? ["monitoring", "action_required", "resolved"]
          : ["monitoring", "resolved"]

    // Generate parameters based on risk level - higher risk = worse parameters
    const baseFilterUsage = riskLevel === "high" ? randomBetween(70, 95) : riskLevel === "medium" ? randomBetween(40, 70) : randomBetween(15, 40)
    const baseTemp = riskLevel === "high" ? randomBetween(26, 35) : riskLevel === "medium" ? randomBetween(24, 28) : randomBetween(20, 25)
    const baseLotVar = riskLevel === "high" ? randomBetween(6, 10) : riskLevel === "medium" ? randomBetween(3, 6) : randomBetween(1, 3)
    const baseChemDrift = riskLevel === "high" ? randomBetween(4, 8) : riskLevel === "medium" ? randomBetween(2, 4) : randomBetween(0, 2)
    const baseHumidity = riskLevel === "high" ? randomBetween(60, 75) : riskLevel === "medium" ? randomBetween(50, 60) : randomBetween(40, 50)
    const baseMtbf = riskLevel === "high" ? randomBetween(60, 75) : riskLevel === "medium" ? randomBetween(75, 85) : randomBetween(85, 98)

    lots.push({
      lotId: `LOT-2025-${String(i).padStart(3, "0")}`,
      productName: products[i % products.length],
      line: lines[i % lines.length],
      plant: plants[i % plants.length],
      startDate: randomDate(new Date("2025-08-01"), new Date("2025-11-01")),
      endDate: randomDate(new Date("2025-11-01"), new Date("2025-11-20")),
      updatedAt: randomDate(new Date("2025-11-10"), new Date("2025-11-15")),
      currentDefectRate: currentDefect,
      predictedDefectRate: predictedDefect,
      riskScore,
      riskLevel,
      keyDriver: drivers[i % drivers.length],
      status: statuses[i % statuses.length],
      parameters: {
        filterUsage: Math.round(baseFilterUsage),
        ambientTemp: Math.round(baseTemp),
        lotVariability: Math.round(baseLotVar),
        chemicalDrift: Math.round(baseChemDrift * 10) / 10,
        humidity: Math.round(baseHumidity),
        equipmentMtbf: Math.round(baseMtbf),
      },
    })
  }
  return lots
}

export const lots: Lot[] = generateLots()

export const causalDriversForLot001: CausalDriver[] = [
  {
    name: "Filter degradation",
    impactPercent: 18,
    evidence: "필터 사용 시간이 권장 교체 주기 대비 142% 초과. 미세 불순물 농도 1.8배 상승 관측.",
    recommendedAction: "필터 즉시 교체 및 교체 주기 단축 (500h → 350h)",
  },
  {
    name: "High ambient temperature",
    impactPercent: 12,
    evidence: "최근 72시간 평균 온도 28.3°C로 기준치(25°C) 초과. 온도-불량률 상관계수 0.78.",
    recommendedAction: "냉각 시스템 점검 및 목표 온도 20°C 유지",
  },
  {
    name: "Lot variability",
    impactPercent: 6,
    evidence: "원재료 Batch #B-447 투입 후 공정 산포 1.5σ 증가.",
    recommendedAction: "불안정 Lot 격리 및 별도 검사 라인 투입",
  },
  {
    name: "Chemical concentration drift",
    impactPercent: 4,
    evidence: "약품 농도 드리프트 +2.1% 관측. 보정 미실시 상태.",
    recommendedAction: "약품 농도 재보정 및 자동 보정 주기 확인",
  },
  {
    name: "Equipment downtime",
    impactPercent: 2,
    evidence: "설비 #EQ-12 비계획 정지 2회 발생. MTBF 저하 추세.",
    recommendedAction: "설비 예방 정비 일정 앞당김",
  },
]

export const actionItems: ActionItem[] = [
  {
    id: "ACT-001",
    lotId: "LOT-2025-001",
    title: "필터 즉시 교체",
    priority: "P0",
    owner: "김민수",
    dueDate: "2025-11-15",
    status: "in_progress",
    createdAt: "2025-11-14",
    description: "필터 사용 시간 초과로 인한 미세 불순물 증가 방지를 위해 즉시 교체 필요",
    relatedDrivers: ["Filter degradation"],
  },
  {
    id: "ACT-002",
    lotId: "LOT-2025-001",
    title: "냉각 시스템 점검",
    priority: "P0",
    owner: "이지은",
    dueDate: "2025-11-15",
    status: "open",
    createdAt: "2025-11-14",
    description: "목표 온도 20°C 유지를 위한 냉각 시스템 전면 점검",
    relatedDrivers: ["High ambient temperature"],
  },
  {
    id: "ACT-003",
    lotId: "LOT-2025-001",
    title: "불안정 Lot 격리",
    priority: "P1",
    owner: "박상호",
    dueDate: "2025-11-16",
    status: "open",
    createdAt: "2025-11-14",
    description: "원재료 Batch #B-447 관련 Lot 격리 처리",
    relatedDrivers: ["Lot variability"],
  },
  {
    id: "ACT-004",
    lotId: "LOT-2025-003",
    title: "약품 농도 재보정",
    priority: "P1",
    owner: "최수연",
    dueDate: "2025-11-17",
    status: "done",
    createdAt: "2025-11-12",
    description: "Chemical concentration 드리프트 보정 실시",
    relatedDrivers: ["Chemical concentration drift"],
  },
  {
    id: "ACT-005",
    lotId: "LOT-2025-005",
    title: "설비 예방 정비",
    priority: "P2",
    owner: "정현우",
    dueDate: "2025-11-18",
    status: "open",
    createdAt: "2025-11-13",
    description: "설비 #EQ-12 MTBF 저하에 대한 예방 정비",
    relatedDrivers: ["Equipment downtime"],
  },
  {
    id: "ACT-006",
    lotId: "LOT-2025-007",
    title: "온도 센서 교정",
    priority: "P1",
    owner: "김민수",
    dueDate: "2025-11-16",
    status: "in_progress",
    createdAt: "2025-11-11",
    description: "온도 센서 교정 및 데이터 정확성 확인",
    relatedDrivers: ["High ambient temperature"],
  },
  {
    id: "ACT-007",
    lotId: "LOT-2025-010",
    title: "원재료 입고 검사 강화",
    priority: "P2",
    owner: "이지은",
    dueDate: "2025-11-19",
    status: "open",
    createdAt: "2025-11-10",
    description: "Lot variability 감소를 위한 입고 검사 기준 강화",
    relatedDrivers: ["Lot variability"],
  },
  {
    id: "ACT-008",
    lotId: "LOT-2025-012",
    title: "필터 교체 주기 단축",
    priority: "P1",
    owner: "박상호",
    dueDate: "2025-11-17",
    status: "escalated",
    createdAt: "2025-11-09",
    description: "필터 교체 주기를 500h에서 350h로 단축하는 방안 검토",
    relatedDrivers: ["Filter degradation"],
  },
  {
    id: "ACT-009",
    lotId: "LOT-2025-015",
    title: "습도 제어 시스템 업그레이드",
    priority: "P2",
    owner: "최수연",
    dueDate: "2025-11-20",
    status: "done",
    createdAt: "2025-11-08",
    description: "습도 변동에 의한 불량률 증가 방지",
    relatedDrivers: ["Humidity fluctuation"],
  },
  {
    id: "ACT-010",
    lotId: "LOT-2025-018",
    title: "설비 진동 모니터링 추가",
    priority: "P2",
    owner: "정현우",
    dueDate: "2025-11-21",
    status: "open",
    createdAt: "2025-11-07",
    description: "설비 이상 조기 감지를 위한 진동 센서 설치",
    relatedDrivers: ["Equipment downtime"],
  },
  {
    id: "ACT-011",
    lotId: "LOT-2025-002",
    title: "공정 파라미터 최적화",
    priority: "P1",
    owner: "김민수",
    dueDate: "2025-11-16",
    status: "in_progress",
    createdAt: "2025-11-13",
    description: "Line B 공정 파라미터 재설정",
    relatedDrivers: ["Chemical concentration drift", "Lot variability"],
  },
  {
    id: "ACT-012",
    lotId: "LOT-2025-020",
    title: "Operator 교육 실시",
    priority: "P2",
    owner: "이지은",
    dueDate: "2025-11-22",
    status: "open",
    createdAt: "2025-11-06",
    description: "교대 근무 시 품질 관리 절차 교육",
    relatedDrivers: ["Operator shift change"],
  },
]

export const dataSourceHealth: DataSourceHealth[] = [
  { source: "MES", keyMatchRate: 98.5, missingRate: 0.8, lastSync: "2025-11-14T14:30:00", status: "healthy" },
  { source: "QMS", keyMatchRate: 95.2, missingRate: 2.1, lastSync: "2025-11-14T14:25:00", status: "healthy" },
  { source: "COA", keyMatchRate: 88.7, missingRate: 5.3, lastSync: "2025-11-14T13:00:00", status: "warning" },
  { source: "Lab", keyMatchRate: 92.1, missingRate: 3.4, lastSync: "2025-11-14T12:45:00", status: "healthy" },
  { source: "Equipment", keyMatchRate: 78.3, missingRate: 8.7, lastSync: "2025-11-14T10:00:00", status: "error" },
]

export const modelInfo: ModelInfo = {
  modelName: "HF-999 Defect Risk Model",
  lastTrainedAt: "2025-11-10T08:00:00",
  accuracy: 94.2,
  driftScore: 0.12,
  thresholdHighRisk: 70,
}

export const keyMappingIssues: KeyMappingIssue[] = [
  { id: "KM-001", source: "Equipment", sourceKey: "eq_temp_c", targetKey: "ambient_temperature", mismatchReason: "단위 불일치 (°F vs °C)", suggestedFix: "°F → °C 변환 로직 적용", severity: "high" },
  { id: "KM-002", source: "COA", sourceKey: "coa_lot_num", targetKey: "lot_id", mismatchReason: "포맷 불일치 (LOT vs L-)", suggestedFix: "정규표현식 매핑 규칙 추가", severity: "high" },
  { id: "KM-003", source: "Lab", sourceKey: "test_result_val", targetKey: "defect_measurement", mismatchReason: "Null 값 과다 (12%)", suggestedFix: "이전 측정값 보간(interpolation) 적용", severity: "medium" },
  { id: "KM-004", source: "MES", sourceKey: "process_time_ms", targetKey: "process_duration_sec", mismatchReason: "단위 불일치 (ms vs sec)", suggestedFix: "ms → sec 자동 변환", severity: "low" },
  { id: "KM-005", source: "QMS", sourceKey: "inspection_code", targetKey: "defect_type", mismatchReason: "코드 체계 상이", suggestedFix: "코드 매핑 테이블 업데이트", severity: "medium" },
  { id: "KM-006", source: "Equipment", sourceKey: "vibration_rms", targetKey: "equipment_health", mismatchReason: "필드 미존재", suggestedFix: "Equipment 스키마에 필드 추가", severity: "high" },
  { id: "KM-007", source: "COA", sourceKey: "supplier_batch", targetKey: "material_batch_id", mismatchReason: "다대일 관계 미처리", suggestedFix: "관계 매핑 로직 추가", severity: "medium" },
]

export const trainingHistory: TrainingHistory[] = [
  { id: "TH-001", date: "2025-11-10", accuracy: 94.2, driftScore: 0.12, triggeredBy: "스케줄 (주간)", status: "completed" },
  { id: "TH-002", date: "2025-11-03", accuracy: 93.8, driftScore: 0.15, triggeredBy: "스케줄 (주간)", status: "completed" },
  { id: "TH-003", date: "2025-10-27", accuracy: 93.1, driftScore: 0.18, triggeredBy: "Drift 임계 초과", status: "completed" },
  { id: "TH-004", date: "2025-10-20", accuracy: 92.5, driftScore: 0.22, triggeredBy: "스케줄 (주간)", status: "completed" },
  { id: "TH-005", date: "2025-10-13", accuracy: 91.9, driftScore: 0.25, triggeredBy: "수동 트리거", status: "completed" },
  { id: "TH-006", date: "2025-10-06", accuracy: 90.3, driftScore: 0.31, triggeredBy: "스케줄 (주간)", status: "failed" },
]

export function generateTrainingTrendData() {
  const data = []
  const now = new Date("2025-11-14T14:30:00")
  const baseAccuracy = 90
  const baseDrift = 0.15

  // Generate 144 data points (24 hours with 10-minute intervals)
  for (let i = 143; i >= 0; i--) {
    const time = new Date(now)
    time.setMinutes(time.getMinutes() - i * 10)

    const year = time.getFullYear()
    const month = String(time.getMonth() + 1).padStart(2, "0")
    const day = String(time.getDate()).padStart(2, "0")
    const hours = time.getHours()
    const minutes = time.getMinutes()
    const timeStr = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
    const dateStr = `${year}-${month}-${day}`

    // Realistic sinusoidal variation
    const t = (143 - i) / 144
    const accuracy = baseAccuracy + Math.sin(t * Math.PI * 4) * 3 + (seededRandom() - 0.5) * 1.5
    const drift = baseDrift + Math.cos(t * Math.PI * 3) * 0.08 + (seededRandom() - 0.5) * 0.03

    data.push({
      time: timeStr,
      date: dateStr,
      accuracy: Math.round(accuracy * 10) / 10,
      drift: Math.round(drift * 100),
    })
  }
  return data
}

export function generateRiskTrendData() {
  const data = []
  const now = new Date("2025-11-14T14:30:00")
  const baseRiskScore = 45
  const basePredictedDefect = 8

  // Generate 144 data points (24 hours with 10-minute intervals)
  for (let i = 143; i >= 0; i--) {
    const time = new Date(now)
    time.setMinutes(time.getMinutes() - i * 10)

    const year = time.getFullYear()
    const month = String(time.getMonth() + 1).padStart(2, "0")
    const date = String(time.getDate()).padStart(2, "0")
    const hours = String(time.getHours()).padStart(2, "0")
    const minutes = String(time.getMinutes()).padStart(2, "0")
    const dateTimeStr = `${month}-${date} ${hours}:${minutes}`

    // Realistic variation with some correlation
    const t = (143 - i) / 144
    const avgRiskScore = baseRiskScore + Math.sin(t * Math.PI * 3) * 12 + (seededRandom() - 0.5) * 8
    const avgPredictedDefect = basePredictedDefect + Math.cos(t * Math.PI * 2) * 4 + (seededRandom() - 0.5) * 2

    data.push({
      dateTime: dateTimeStr,
      avgRiskScore: Math.round(avgRiskScore),
      avgPredictedDefect: Math.round(avgPredictedDefect * 10) / 10,
    })
  }
  return data
}

export const auditLog: AuditLogEntry[] = [
  { id: "AL-001", timestamp: "2025-11-14T15:30:00", user: "김민수", action: "Threshold 변경", detail: "High Risk 기준 75 → 70 변경" },
  { id: "AL-002", timestamp: "2025-11-10T08:00:00", user: "System", action: "모델 재학습", detail: "주간 스케줄 재학습 완료 (Accuracy 94.2%)" },
  { id: "AL-003", timestamp: "2025-11-09T11:20:00", user: "이지은", action: "Feature 추가", detail: "humidity_variance 피처 추가" },
  { id: "AL-004", timestamp: "2025-11-08T09:15:00", user: "박상호", action: "데이터 소스 연결", detail: "Equipment 로그 신규 연결" },
  { id: "AL-005", timestamp: "2025-11-07T14:00:00", user: "System", action: "Drift 알림", detail: "Drift score 0.25 임계 초과 알림" },
  { id: "AL-006", timestamp: "2025-11-06T10:30:00", user: "최수연", action: "Action 생성", detail: "ACT-009 습도 제어 시스템 업그레이드" },
  { id: "AL-007", timestamp: "2025-11-05T16:45:00", user: "정현우", action: "모델 수동 트리거", detail: "수동 재학습 요청" },
  { id: "AL-008", timestamp: "2025-11-04T08:00:00", user: "System", action: "데이터 동기화", detail: "COA 동기화 지연 (2시간)" },
]

export const featureImportance: FeatureImportance[] = [
  { feature: "filter_usage_hours", importance: 0.23 },
  { feature: "ambient_temperature", importance: 0.18 },
  { feature: "lot_variability_index", importance: 0.14 },
  { feature: "chemical_concentration", importance: 0.11 },
  { feature: "equipment_mtbf", importance: 0.09 },
  { feature: "humidity_variance", importance: 0.07 },
  { feature: "operator_experience", importance: 0.06 },
  { feature: "material_batch_quality", importance: 0.05 },
  { feature: "process_duration", importance: 0.04 },
  { feature: "vibration_rms", importance: 0.03 },
]

export function generateRiskTrend(): RiskTrendPoint[] {
  const points: RiskTrendPoint[] = []
  const now = new Date("2025-11-14")
  for (let i = 89; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    const base = 35 + Math.sin(i * 0.1) * 10
    points.push({
      date: date.toISOString().split("T")[0],
      avgRiskScore: Math.round(base + seededRandom() * 15),
      avgPredictedDefect: Math.round((base / 5 + seededRandom() * 3) * 10) / 10,
    })
  }
  return points
}

export const riskTrend: RiskTrendPoint[] = generateRiskTrend()

export const lot001Timeline: TimelineEvent[] = [
  { timestamp: "2025-11-01T08:00:00", type: "inspection", description: "Lot 생산 시작. 초기 검사 Pass." },
  { timestamp: "2025-11-03T14:30:00", type: "temperature", description: "온도 센서 경고: 28.3°C 기록 (기준 25°C)" },
  { timestamp: "2025-11-05T09:00:00", type: "filter", description: "필터 사용 시간 500h 도달 (교체 권장 시점)" },
  { timestamp: "2025-11-07T11:15:00", type: "chemical", description: "약품 농도 드리프트 +2.1% 감지" },
  { timestamp: "2025-11-09T16:00:00", type: "equipment", description: "설비 #EQ-12 비계획 정지 (30분)" },
  { timestamp: "2025-11-11T10:00:00", type: "filter", description: "필터 사용 시간 710h (권장 대비 142% 초과)" },
  { timestamp: "2025-11-13T08:30:00", type: "inspection", description: "중간 검사: 불량률 8.0% 확인" },
  { timestamp: "2025-11-14T06:00:00", type: "equipment", description: "AI 예측: 불량률 22% 상승 예측. Risk Score 88." },
]

export const savedScenarios: SavedScenario[] = [
  {
    id: "SC-001",
    name: "필터 교체 시나리오",
    lotId: "LOT-2025-001",
    filterUsage: 30,
    ambientTemp: 22,
    lotVariability: 3,
    chemicalDrift: 1,
    humidity: 45,
    equipmentMtbf: 95,
    simulatedDefect: 4.2,
    createdAt: "2025-11-13",
  },
  {
    id: "SC-002",
    name: "온도 제어 시나리오",
    lotId: "LOT-2025-001",
    filterUsage: 80,
    ambientTemp: 20,
    lotVariability: 5,
    chemicalDrift: 2,
    humidity: 50,
    equipmentMtbf: 85,
    simulatedDefect: 8.5,
    createdAt: "2025-11-12",
  },
]
