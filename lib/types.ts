export type RiskLevel = "low" | "medium" | "high"
export type LotStatus = "monitoring" | "action_required" | "resolved"
export type ActionPriority = "P0" | "P1" | "P2"
export type ActionStatus = "open" | "in_progress" | "done" | "escalated"
export type DataSourceName = "MES" | "QMS" | "COA" | "Lab" | "Equipment"
export type DataSourceStatus = "healthy" | "warning" | "error"

export interface LotParameters {
  filterUsage: number      // 0-100%, lower is better
  ambientTemp: number      // 15-40°C, optimal is 23°C
  lotVariability: number   // 0-10, lower is better
  chemicalDrift: number    // 0-10%, lower is better
  humidity: number         // 30-80%, optimal is 45%
  equipmentMtbf: number    // 50-100%, higher is better
}

export interface Lot {
  lotId: string
  productName: string
  line: string
  plant: string
  startDate: string
  endDate: string
  updatedAt: string
  currentDefectRate: number
  predictedDefectRate: number
  riskScore: number
  riskLevel: RiskLevel
  keyDriver: string
  status: LotStatus
  parameters: LotParameters
}

export interface CausalDriver {
  name: string
  impactPercent: number
  evidence: string
  recommendedAction: string
}

export interface ActionItem {
  id: string
  lotId: string
  title: string
  priority: ActionPriority
  owner: string
  dueDate: string
  status: ActionStatus
  createdAt: string
  description?: string
  relatedDrivers?: string[]
}

export interface DataSourceHealth {
  source: DataSourceName
  keyMatchRate: number
  missingRate: number
  lastSync: string
  status: DataSourceStatus
}

export interface ModelInfo {
  modelName: string
  lastTrainedAt: string
  accuracy: number
  driftScore: number
  thresholdHighRisk: number
}

export interface KeyMappingIssue {
  id: string
  source: DataSourceName
  sourceKey: string
  targetKey: string
  mismatchReason: string
  suggestedFix: string
  severity: "low" | "medium" | "high"
}

export interface TrainingHistory {
  id: string
  date: string
  accuracy: number
  driftScore: number
  triggeredBy: string
  status: "completed" | "failed" | "running"
}

export interface AuditLogEntry {
  id: string
  timestamp: string
  user: string
  action: string
  detail: string
}

export interface FeatureImportance {
  feature: string
  importance: number
}

export interface RiskTrendPoint {
  date: string
  avgRiskScore: number
  avgPredictedDefect: number
}

export interface TimelineEvent {
  timestamp: string
  type: "temperature" | "filter" | "equipment" | "chemical" | "inspection"
  description: string
}

export interface SavedScenario {
  id: string
  name: string
  lotId: string
  filterUsage: number
  ambientTemp: number
  lotVariability: number
  chemicalDrift: number
  humidity: number
  equipmentMtbf: number
  simulatedDefect: number
  createdAt: string
}
