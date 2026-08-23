export type RiskLevel = 'HEALTHY' | 'WARNING' | 'HIGH' | 'CRITICAL';
export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'INFO';
export type AlertStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED' | 'ESCALATED';
export type TransferStatus = 'RECOMMENDED' | 'APPROVED' | 'IN_TRANSIT' | 'COMPLETED' | 'REJECTED';

export type UserRole = 'NATIONAL_ADMIN' | 'STATE_ADMIN' | 'DISTRICT_OFFICER' | 'PHC_OFFICER';

export interface MedicineItem {
  id: string;
  name: string;
  category: 'Antibiotics' | 'Analgesics' | 'Cardiovascular' | 'Antidiabetic' | 'Respiratory' | 'Emergency/IV' | 'Vaccines' | 'Antimalarial' | 'Maternal Health' | 'Diagnostics';
  currentStock: number;
  unit: string;
  dailyConsumptionVelocity: number;
  safetyStockThreshold: number;
  reorderPoint: number;
  daysRemaining: number;
  predicted14DayDemand: number;
  predicted30DayDemand: number;
  predicted90DayDemand: number;
  stockoutRisk: RiskLevel;
  predictedShortageDays: number;
  confidenceScore: number;
  batchNumber: string;
  expiryDate: string; // YYYY-MM-DD
  daysToExpiry: number;
  unitCostInr: number;
}

export interface BedCapacity {
  totalGeneralBeds: number;
  occupiedGeneralBeds: number;
  totalIcuBeds: number;
  occupiedIcuBeds: number;
  totalOxygenBeds: number;
  occupiedOxygenBeds: number;
  totalPediatricBeds: number;
  occupiedPediatricBeds: number;
  overallOccupancyPercent: number;
  predicted48HourOccupancyPercent: number;
  occupancyTrend: 'STABLE' | 'RISING' | 'CRITICAL_SURGE' | 'FALLING';
}

export interface StaffRole {
  roleName: string;
  sanctioned: number;
  present: number;
  onLeave: number;
  shiftCoveragePercent: number;
  workloadIndex: number; // 0-100
}

export interface StaffIntelligence {
  totalStaff: number;
  presentStaff: number;
  overallAttendancePercent: number;
  peakHourDeficitDetected: boolean;
  peakHourShortagePercent: number;
  fatigueIndex: number; // 0-100
  roles: StaffRole[];
  recommendedAction?: string;
}

export interface MedicalEquipment {
  id: string;
  name: string;
  totalUnits: number;
  operationalUnits: number;
  underMaintenance: number;
  lastInspectionDate: string;
  status: 'OPERATIONAL' | 'DEGRADED' | 'CRITICAL_FAILURE';
}

export interface DiseaseTrend {
  category: string;
  casesToday: number;
  casesLastWeekAvg: number;
  growthPercentage: number;
  isAnomaly: boolean;
}

export interface PhcHealthScore {
  overall: number; // 0-100
  medicineScore: number; // 0-100
  bedsScore: number; // 0-100
  staffScore: number; // 0-100
  demandPressureScore: number; // 0-100
  emergencyReadinessScore: number; // 0-100
  explanation: string;
}

export interface PHCNode {
  id: string;
  name: string;
  code: string;
  district: string;
  state: string;
  pinCode: string;
  latitude: number;
  longitude: number;
  coveragePopulation: number;
  status: RiskLevel;
  healthScore: PhcHealthScore;
  dailyPatientFootfall: number;
  footfallGrowthRate: number; // percentage vs normal
  footfallTrend: number[]; // past 7 days
  medicines: MedicineItem[];
  beds: BedCapacity;
  staff: StaffIntelligence;
  equipment: MedicalEquipment[];
  diseaseTrends: DiseaseTrend[];
  environmentalFactors: {
    temperatureC: number;
    rainfallMm: number;
    floodRiskIndex: number; // 0-100
    dengueVectorRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'SEVERE';
    airQualityIndex: number;
  };
  lastSyncedAt: string;
  connectedWarehouseId: string;
}

export interface RedistributionRecommendation {
  id: string;
  sourcePhcId: string;
  sourcePhcName: string;
  targetPhcId: string;
  targetPhcName: string;
  medicineId: string;
  medicineName: string;
  quantity: number;
  unit: string;
  distanceKm: number;
  estimatedDeliveryHours: number;
  estimatedCostInr: number;
  emergencyPriority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  riskReductionPercent: number;
  reason: string;
  urgencyExplanation: string[];
  status: TransferStatus;
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  trackingNumber?: string;
}

export interface OutbreakAnomaly {
  id: string;
  phcId: string;
  phcName: string;
  district: string;
  diseaseCategory: string;
  baselineCasesPerDay: number;
  currentCasesPerDay: number;
  surgeFactor: number;
  confidenceScore: number;
  detectedAt: string;
  severity: RiskLevel;
  trend: 'RAPIDLY_ACCELERATING' | 'ELEVATED' | 'PLATEAUING';
  recommendedInvestigation: string;
  countermeasures: string[];
}

export interface AlertItem {
  id: string;
  severity: AlertSeverity;
  status: AlertStatus;
  title: string;
  phcId: string;
  phcName: string;
  district: string;
  category: 'MEDICINE_SHORTAGE' | 'BED_CRISIS' | 'STAFF_DEFICIT' | 'OUTBREAK' | 'EXPIRY_RISK' | 'EQUIPMENT_FAIL';
  description: string;
  rootCauses: string[];
  recommendedAction: string;
  timestamp: string;
  assignedTo?: string;
}

export interface FederatedRoundMetric {
  roundNumber: number;
  participatingNodes: number;
  globalModelAccuracy: number;
  avgLocalLoss: number;
  privacyEpsilon: number; // Differential privacy ε
  communicationBandwidthKb: number;
  rawPatientDataTransferredBytes: number; // MUST BE 0
  timestamp: string;
  convergenceStatus: 'CONVERGING' | 'OPTIMAL' | 'TRAINING';
}

export interface FederatedNodeStatus {
  id: string;
  name: string;
  district: string;
  localDatasetSize: number;
  localAccuracy: number;
  localLoss: number;
  lastGradientSentAt: string;
  status: 'ONLINE_SYNCED' | 'TRAINING_LOCAL' | 'GRADIENTS_SENT' | 'RECEIVING_WEIGHTS';
  differentialPrivacyNoiseLevel: number;
}

export interface BricsCountryNode {
  countryCode: string;
  countryName: string;
  flagEmoji: string;
  capital: string;
  participatingHealthCentres: number;
  localModelVersion: string;
  localAccuracyPercent: number;
  differentialPrivacyBudgetSpent: number;
  localDataEncrypted: boolean;
  privacyStatus: 'ZERO_DATA_SHARED_ENCLAVE_VERIFIED' | 'FEDERATED_SECURE';
  primarySurveillanceFocus: string;
  lastWeightSyncAt: string;
}

export interface SimulationScenarioRequest {
  scenarioType: 'DENGUE_OUTBREAK' | 'MONSOON_FLOOD' | 'HEATWAVE' | 'PANDEMIC_WAVE' | 'CYCLONE' | 'SUPPLY_CHAIN_COLLAPSE';
  targetDistrict: string;
  surgePercentage: number;
  durationDays: number;
  staffAbsencePercentage: number;
  logisticsDelayHours: number;
}

export interface SimulationResult {
  scenarioName: string;
  targetDistrict: string;
  affectedPhcCount: number;
  predictedPatientSurge: number;
  predictedBedDeficit: number;
  predictedMedicineDeficitUnits: number;
  criticalPhcsBefore: number;
  criticalPhcsAfterIntervention: number;
  projectedStockoutEvents: { phcName: string; medicineName: string; hoursToStockout: number }[];
  recommendedRedistributions: RedistributionRecommendation[];
  mitigationImpactSummary: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userRole: UserRole;
  userName: string;
  action: string;
  details: string;
  ipAddress: string;
  nodeAffected: string;
  status: 'SUCCESS' | 'WARNING' | 'FAILED';
}

export interface NationalOverviewSummary {
  totalPhcs: number;
  activePhcs: number;
  criticalPhcs: number;
  warningPhcs: number;
  healthyPhcs: number;
  nationalReadinessScore: number;
  medicineStockoutRisksCount: number;
  avgBedOccupancyPercent: number;
  avgStaffAttendancePercent: number;
  totalPatientFootfallToday: number;
  activeEmergencyAlertsCount: number;
  pendingRedistributionsCount: number;
  predictedCriticalStockoutsIn72Hours: number;
  nearExpiryMedicinesCount: number;
}

export interface OfflineSyncPayload {
  phcId: string;
  transactions: {
    id: string;
    medicineId: string;
    quantityUsed: number;
    recordedAt: string;
    batchNumber: string;
  }[];
  patientRegistrations: {
    id: string;
    recordedAt: string;
    diseaseCategory: string;
    triageLevel: 'MILD' | 'MODERATE' | 'SEVERE';
  }[];
  staffAttendanceLogs: {
    staffRoleId: string;
    presentCount: number;
    shift: 'MORNING' | 'EVENING' | 'NIGHT';
    recordedAt: string;
  }[];
}
