import {
  PHCNode,
  MedicineItem,
  BedCapacity,
  StaffIntelligence,
  MedicalEquipment,
  DiseaseTrend,
  RedistributionRecommendation,
  OutbreakAnomaly,
  AlertItem,
  FederatedRoundMetric,
  FederatedNodeStatus,
  BricsCountryNode,
  AuditLog,
  NationalOverviewSummary,
} from '../src/types';

// Helper to generate realistic medicine list
export function generateMedicines(isCritical: boolean = false, isWarning: boolean = false): MedicineItem[] {
  const baseMedicines: Array<Omit<MedicineItem, 'id' | 'currentStock' | 'dailyConsumptionVelocity' | 'daysRemaining' | 'predicted14DayDemand' | 'predicted30DayDemand' | 'predicted90DayDemand' | 'stockoutRisk' | 'predictedShortageDays' | 'confidenceScore' | 'daysToExpiry'>> = [
    {
      name: 'Paracetamol 500mg Tablets',
      category: 'Analgesics',
      unit: 'tablets',
      safetyStockThreshold: 2500,
      reorderPoint: 4000,
      batchNumber: 'PCM-2026-B89',
      expiryDate: '2026-11-15',
      unitCostInr: 1.2,
    },
    {
      name: 'Amoxicillin + Clavulanic Acid 625mg',
      category: 'Antibiotics',
      unit: 'strips (10s)',
      safetyStockThreshold: 450,
      reorderPoint: 800,
      batchNumber: 'AMX-2026-C14',
      expiryDate: '2027-02-28',
      unitCostInr: 45.0,
    },
    {
      name: 'Azithromycin 500mg',
      category: 'Antibiotics',
      unit: 'strips (3s)',
      safetyStockThreshold: 350,
      reorderPoint: 650,
      batchNumber: 'AZI-2026-D44',
      expiryDate: '2026-10-30',
      unitCostInr: 32.0,
    },
    {
      name: 'Oral Rehydration Salts (ORS) 21.8g Sachet',
      category: 'Emergency/IV',
      unit: 'sachets',
      safetyStockThreshold: 3000,
      reorderPoint: 5500,
      batchNumber: 'ORS-2026-E02',
      expiryDate: '2027-08-12',
      unitCostInr: 4.5,
    },
    {
      name: 'IV Ringer Lactate 500ml',
      category: 'Emergency/IV',
      unit: 'bottles',
      safetyStockThreshold: 600,
      reorderPoint: 1200,
      batchNumber: 'RL-2026-F91',
      expiryDate: '2027-05-20',
      unitCostInr: 28.0,
    },
    {
      name: 'Insulin Regular (Human) 100 IU/ml',
      category: 'Antidiabetic',
      unit: 'vials',
      safetyStockThreshold: 120,
      reorderPoint: 250,
      batchNumber: 'INS-2026-G19',
      expiryDate: '2026-09-18', // Near expiry candidate
      unitCostInr: 140.0,
    },
    {
      name: 'Salbutamol Inhaler (100mcg/dose)',
      category: 'Respiratory',
      unit: 'canisters',
      safetyStockThreshold: 180,
      reorderPoint: 320,
      batchNumber: 'SAL-2026-H82',
      expiryDate: '2027-04-15',
      unitCostInr: 85.0,
    },
    {
      name: 'Doxycycline 100mg Capsules',
      category: 'Antibiotics',
      unit: 'capsules',
      safetyStockThreshold: 1500,
      reorderPoint: 2800,
      batchNumber: 'DOX-2026-I07',
      expiryDate: '2026-09-05', // High priority near expiry
      unitCostInr: 2.1,
    },
    {
      name: 'Artemether + Lumefantrine (Antimalarial)',
      category: 'Antimalarial',
      unit: 'packs',
      safetyStockThreshold: 200,
      reorderPoint: 400,
      batchNumber: 'ART-2026-J55',
      expiryDate: '2027-01-10',
      unitCostInr: 68.0,
    },
    {
      name: 'Anti-Rabies Vaccine (ARV) 0.5ml',
      category: 'Vaccines',
      unit: 'vials',
      safetyStockThreshold: 80,
      reorderPoint: 180,
      batchNumber: 'ARV-2026-K32',
      expiryDate: '2027-03-25',
      unitCostInr: 320.0,
    },
    {
      name: 'Oxytocin Injection 5 IU/ml',
      category: 'Maternal Health',
      unit: 'ampoules',
      safetyStockThreshold: 150,
      reorderPoint: 300,
      batchNumber: 'OXY-2026-L74',
      expiryDate: '2026-12-10',
      unitCostInr: 24.0,
    },
    {
      name: 'Amlodipine 5mg Tablets',
      category: 'Cardiovascular',
      unit: 'tablets',
      safetyStockThreshold: 3500,
      reorderPoint: 6000,
      batchNumber: 'AML-2026-M11',
      expiryDate: '2027-06-30',
      unitCostInr: 0.9,
    },
    {
      name: 'Metformin 500mg Tablets',
      category: 'Antidiabetic',
      unit: 'tablets',
      safetyStockThreshold: 4000,
      reorderPoint: 7000,
      batchNumber: 'MET-2026-N29',
      expiryDate: '2027-09-15',
      unitCostInr: 1.1,
    },
    {
      name: 'Rapid Dengue NS1/IgG/IgM Test Kits',
      category: 'Diagnostics',
      unit: 'kits',
      safetyStockThreshold: 250,
      reorderPoint: 500,
      batchNumber: 'DNG-2026-Q08',
      expiryDate: '2026-10-15',
      unitCostInr: 95.0,
    }
  ];

  return baseMedicines.map((m, idx) => {
    let velocityMultiplier = isCritical ? 1.9 : isWarning ? 1.3 : 1.0;
    let stockMultiplier = isCritical ? 0.28 : isWarning ? 0.55 : 1.6;

    // Introduce specific variations for Dengue kits or IV fluids in outbreak zones
    if (m.category === 'Diagnostics' || m.name.includes('IV Ringer') || m.name.includes('Paracetamol')) {
      if (isCritical) {
        velocityMultiplier = 2.8;
        stockMultiplier = 0.2;
      }
    }

    const dailyConsumption = Math.max(8, Math.round((m.reorderPoint / 25) * velocityMultiplier));
    const currentStock = Math.round(m.reorderPoint * stockMultiplier + Math.random() * (m.reorderPoint * 0.2));
    const daysRemaining = Number((currentStock / Math.max(dailyConsumption, 1)).toFixed(1));
    const predicted14DayDemand = Math.round(dailyConsumption * 14 * (1 + (isCritical ? 0.25 : 0.05)));
    const predicted30DayDemand = Math.round(dailyConsumption * 30 * (1 + (isCritical ? 0.35 : 0.08)));
    const predicted90DayDemand = Math.round(dailyConsumption * 90 * 1.1);

    let stockoutRisk: MedicineItem['stockoutRisk'] = 'HEALTHY';
    let predictedShortageDays = 999;

    if (daysRemaining <= 4) {
      stockoutRisk = 'CRITICAL';
      predictedShortageDays = Math.max(1, Math.round(daysRemaining));
    } else if (daysRemaining <= 9) {
      stockoutRisk = 'HIGH';
      predictedShortageDays = Math.round(daysRemaining);
    } else if (daysRemaining <= 16) {
      stockoutRisk = 'WARNING';
      predictedShortageDays = Math.round(daysRemaining);
    }

    const expDate = new Date(m.expiryDate);
    const now = new Date('2026-08-21');
    const diffTime = expDate.getTime() - now.getTime();
    const daysToExpiry = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    return {
      id: `med-${idx + 1}-${m.name.substring(0, 3).toLowerCase()}`,
      ...m,
      currentStock,
      dailyConsumptionVelocity: dailyConsumption,
      daysRemaining,
      predicted14DayDemand,
      predicted30DayDemand,
      predicted90DayDemand,
      stockoutRisk,
      predictedShortageDays,
      confidenceScore: Math.round(88 + Math.random() * 9),
      daysToExpiry,
    };
  });
}

export function calculatePhcHealthScore(
  medicines: MedicineItem[],
  beds: BedCapacity,
  staff: StaffIntelligence,
  footfallGrowthRate: number
): { overall: number; medicineScore: number; bedsScore: number; staffScore: number; demandPressureScore: number; emergencyReadinessScore: number; explanation: string } {
  // Medicine score (0-100)
  const criticalMeds = medicines.filter(m => m.stockoutRisk === 'CRITICAL').length;
  const highRiskMeds = medicines.filter(m => m.stockoutRisk === 'HIGH').length;
  const warningMeds = medicines.filter(m => m.stockoutRisk === 'WARNING').length;
  const medPenalty = criticalMeds * 20 + highRiskMeds * 10 + warningMeds * 4;
  const medicineScore = Math.max(15, Math.min(100, Math.round(100 - medPenalty)));

  // Beds score (0-100) - based on occupancy headroom
  const bedOccupancy = beds.overallOccupancyPercent;
  let bedsScore = 100;
  if (bedOccupancy > 90) bedsScore = 30;
  else if (bedOccupancy > 80) bedsScore = 55;
  else if (bedOccupancy > 70) bedsScore = 75;
  else bedsScore = 95;

  // Staff score (0-100)
  const staffScore = Math.max(20, Math.min(100, Math.round(staff.overallAttendancePercent * (staff.peakHourDeficitDetected ? 0.75 : 1.0))));

  // Demand pressure score (higher is calmer/better, low is high strain)
  let demandPressureScore = 90;
  if (footfallGrowthRate > 40) demandPressureScore = 35;
  else if (footfallGrowthRate > 20) demandPressureScore = 58;
  else if (footfallGrowthRate > 10) demandPressureScore = 75;
  else if (footfallGrowthRate < -10) demandPressureScore = 92;

  // Emergency readiness (weighted blend of cold-chain, equipment, safety buffers)
  const emergencyReadinessScore = Math.round(medicineScore * 0.4 + bedsScore * 0.3 + staffScore * 0.3);

  // Overall composite
  const overall = Math.round(
    medicineScore * 0.30 +
    bedsScore * 0.25 +
    staffScore * 0.20 +
    demandPressureScore * 0.15 +
    emergencyReadinessScore * 0.10
  );

  let explanation = '';
  if (overall < 50) {
    explanation = `Critical operational strain: ${criticalMeds} core medicines facing immediate stock-out, bed occupancy at ${bedOccupancy}%, and demand surge of +${footfallGrowthRate}%. Urgent mutual aid redistribution recommended.`;
  } else if (overall < 70) {
    explanation = `Moderate vulnerability detected: Medicine reserves are strained (${warningMeds + highRiskMeds} flagged) with staff coverage at ${staff.overallAttendancePercent}%. Buffer replenishment advised.`;
  } else {
    explanation = `Optimal operational resilience: Robust inventory buffers (${medicineScore}/100), balanced bed headroom (${bedOccupancy}% occupied), and steady staff coverage.`;
  }

  return {
    overall,
    medicineScore,
    bedsScore,
    staffScore,
    demandPressureScore,
    emergencyReadinessScore,
    explanation,
  };
}

// Initial 18 PHC nodes across Andhra Pradesh / Regional districts
export const INITIAL_PHCS: PHCNode[] = [
  {
    id: 'phc-204',
    name: 'PHC Bheemunipatnam (Bheemili)',
    code: 'PHC-AP-VSKP-204',
    district: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    pinCode: '531163',
    latitude: 17.8912,
    longitude: 83.4542,
    coveragePopulation: 48500,
    status: 'CRITICAL',
    dailyPatientFootfall: 248,
    footfallGrowthRate: 37,
    footfallTrend: [175, 182, 195, 210, 228, 239, 248],
    medicines: generateMedicines(true, false),
    beds: {
      totalGeneralBeds: 24,
      occupiedGeneralBeds: 23,
      totalIcuBeds: 4,
      occupiedIcuBeds: 4,
      totalOxygenBeds: 12,
      occupiedOxygenBeds: 11,
      totalPediatricBeds: 8,
      occupiedPediatricBeds: 7,
      overallOccupancyPercent: 93,
      predicted48HourOccupancyPercent: 98,
      occupancyTrend: 'CRITICAL_SURGE',
    },
    staff: {
      totalStaff: 22,
      presentStaff: 15,
      overallAttendancePercent: 68,
      peakHourDeficitDetected: true,
      peakHourShortagePercent: 38,
      fatigueIndex: 86,
      roles: [
        { roleName: 'Medical Officers (MBBS)', sanctioned: 4, present: 2, onLeave: 2, shiftCoveragePercent: 50, workloadIndex: 94 },
        { roleName: 'Staff Nurses', sanctioned: 8, present: 6, onLeave: 2, shiftCoveragePercent: 75, workloadIndex: 88 },
        { roleName: 'Pharmacists', sanctioned: 2, present: 1, onLeave: 1, shiftCoveragePercent: 50, workloadIndex: 90 },
        { roleName: 'Lab Technicians', sanctioned: 3, present: 2, onLeave: 1, shiftCoveragePercent: 66, workloadIndex: 82 },
        { roleName: 'ANM / Health Workers', sanctioned: 5, present: 4, onLeave: 1, shiftCoveragePercent: 80, workloadIndex: 78 }
      ],
      recommendedAction: 'Deploy 2 temporary Medical Officers and 2 Staff Nurses from PHC-211 Anandapuram within 6 hours.'
    },
    equipment: [
      { id: 'eq-1', name: 'High-Flow Oxygen Concentrators', totalUnits: 6, operationalUnits: 5, underMaintenance: 1, lastInspectionDate: '2026-08-10', status: 'OPERATIONAL' },
      { id: 'eq-2', name: 'Automated Hematology Analyzer', totalUnits: 1, operationalUnits: 1, underMaintenance: 0, lastInspectionDate: '2026-08-15', status: 'OPERATIONAL' },
      { id: 'eq-3', name: 'Multipara Patient Monitor', totalUnits: 6, operationalUnits: 4, underMaintenance: 2, lastInspectionDate: '2026-08-02', status: 'DEGRADED' },
      { id: 'eq-4', name: 'Cold Chain ILR Refrigerator', totalUnits: 2, operationalUnits: 2, underMaintenance: 0, lastInspectionDate: '2026-08-18', status: 'OPERATIONAL' }
    ],
    diseaseTrends: [
      { category: 'Dengue / Vector-borne', casesToday: 58, casesLastWeekAvg: 20, growthPercentage: 190, isAnomaly: true },
      { category: 'Acute Respiratory Infections', casesToday: 64, casesLastWeekAvg: 52, growthPercentage: 23, isAnomaly: false },
      { category: 'Gastrointestinal / Waterborne', casesToday: 42, casesLastWeekAvg: 38, growthPercentage: 10, isAnomaly: false },
      { category: 'Cardiovascular / Diabetes NCD', casesToday: 54, casesLastWeekAvg: 51, growthPercentage: 5, isAnomaly: false },
      { category: 'Maternal & Child Health', casesToday: 30, casesLastWeekAvg: 29, growthPercentage: 3, isAnomaly: false }
    ],
    environmentalFactors: {
      temperatureC: 32.4,
      rainfallMm: 48.0,
      floodRiskIndex: 65,
      dengueVectorRisk: 'SEVERE',
      airQualityIndex: 74,
    },
    lastSyncedAt: '2026-08-21T06:18:22Z',
    connectedWarehouseId: 'WH-VSKP-CENTRAL',
    healthScore: {
      overall: 48,
      medicineScore: 42,
      bedsScore: 35,
      staffScore: 62,
      demandPressureScore: 38,
      emergencyReadinessScore: 45,
      explanation: 'Critical shortage predicted within 72 hours due to +37% footfall surge, dengue cluster spike (58 cases/day), and 93% bed occupancy.'
    }
  },
  {
    id: 'phc-211',
    name: 'PHC Anandapuram',
    code: 'PHC-AP-VSKP-211',
    district: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    pinCode: '530052',
    latitude: 17.9158,
    longitude: 83.3985,
    coveragePopulation: 36200,
    status: 'HEALTHY',
    dailyPatientFootfall: 110,
    footfallGrowthRate: -4,
    footfallTrend: [118, 115, 112, 108, 114, 111, 110],
    medicines: generateMedicines(false, false),
    beds: {
      totalGeneralBeds: 20,
      occupiedGeneralBeds: 9,
      totalIcuBeds: 2,
      occupiedIcuBeds: 0,
      totalOxygenBeds: 8,
      occupiedOxygenBeds: 2,
      totalPediatricBeds: 6,
      occupiedPediatricBeds: 2,
      overallOccupancyPercent: 36,
      predicted48HourOccupancyPercent: 40,
      occupancyTrend: 'STABLE',
    },
    staff: {
      totalStaff: 18,
      presentStaff: 17,
      overallAttendancePercent: 94,
      peakHourDeficitDetected: false,
      peakHourShortagePercent: 0,
      fatigueIndex: 32,
      roles: [
        { roleName: 'Medical Officers (MBBS)', sanctioned: 3, present: 3, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 45 },
        { roleName: 'Staff Nurses', sanctioned: 6, present: 6, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 40 },
        { roleName: 'Pharmacists', sanctioned: 2, present: 2, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 38 },
        { roleName: 'Lab Technicians', sanctioned: 3, present: 2, onLeave: 1, shiftCoveragePercent: 66, workloadIndex: 50 },
        { roleName: 'ANM / Health Workers', sanctioned: 4, present: 4, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 42 }
      ],
    },
    equipment: [
      { id: 'eq-1', name: 'High-Flow Oxygen Concentrators', totalUnits: 4, operationalUnits: 4, underMaintenance: 0, lastInspectionDate: '2026-08-12', status: 'OPERATIONAL' },
      { id: 'eq-2', name: 'Automated Hematology Analyzer', totalUnits: 1, operationalUnits: 1, underMaintenance: 0, lastInspectionDate: '2026-08-14', status: 'OPERATIONAL' },
      { id: 'eq-3', name: 'Multipara Patient Monitor', totalUnits: 4, operationalUnits: 4, underMaintenance: 0, lastInspectionDate: '2026-08-09', status: 'OPERATIONAL' },
      { id: 'eq-4', name: 'Cold Chain ILR Refrigerator', totalUnits: 2, operationalUnits: 2, underMaintenance: 0, lastInspectionDate: '2026-08-16', status: 'OPERATIONAL' }
    ],
    diseaseTrends: [
      { category: 'Dengue / Vector-borne', casesToday: 6, casesLastWeekAvg: 8, growthPercentage: -25, isAnomaly: false },
      { category: 'Acute Respiratory Infections', casesToday: 32, casesLastWeekAvg: 35, growthPercentage: -8, isAnomaly: false },
      { category: 'Gastrointestinal / Waterborne', casesToday: 20, casesLastWeekAvg: 22, growthPercentage: -9, isAnomaly: false },
      { category: 'Cardiovascular / Diabetes NCD', casesToday: 38, casesLastWeekAvg: 36, growthPercentage: 5, isAnomaly: false },
      { category: 'Maternal & Child Health', casesToday: 14, casesLastWeekAvg: 15, growthPercentage: -6, isAnomaly: false }
    ],
    environmentalFactors: {
      temperatureC: 31.8,
      rainfallMm: 12.0,
      floodRiskIndex: 20,
      dengueVectorRisk: 'LOW',
      airQualityIndex: 58,
    },
    lastSyncedAt: '2026-08-21T06:20:10Z',
    connectedWarehouseId: 'WH-VSKP-CENTRAL',
    healthScore: {
      overall: 92,
      medicineScore: 95,
      bedsScore: 94,
      staffScore: 96,
      demandPressureScore: 90,
      emergencyReadinessScore: 93,
      explanation: 'Optimal surplus capacity. Available as top-tier mutual aid donor node for neighboring deficit centres.'
    }
  },
  {
    id: 'phc-218',
    name: 'PHC Anakapalle Rural',
    code: 'PHC-AP-ANKP-218',
    district: 'Anakapalli',
    state: 'Andhra Pradesh',
    pinCode: '531001',
    latitude: 17.6895,
    longitude: 83.0035,
    coveragePopulation: 52000,
    status: 'HIGH',
    dailyPatientFootfall: 215,
    footfallGrowthRate: 28,
    footfallTrend: [160, 168, 179, 190, 198, 208, 215],
    medicines: generateMedicines(false, true),
    beds: {
      totalGeneralBeds: 22,
      occupiedGeneralBeds: 19,
      totalIcuBeds: 3,
      occupiedIcuBeds: 2,
      totalOxygenBeds: 10,
      occupiedOxygenBeds: 9,
      totalPediatricBeds: 6,
      occupiedPediatricBeds: 5,
      overallOccupancyPercent: 85,
      predicted48HourOccupancyPercent: 92,
      occupancyTrend: 'RISING',
    },
    staff: {
      totalStaff: 20,
      presentStaff: 16,
      overallAttendancePercent: 80,
      peakHourDeficitDetected: true,
      peakHourShortagePercent: 25,
      fatigueIndex: 72,
      roles: [
        { roleName: 'Medical Officers (MBBS)', sanctioned: 3, present: 2, onLeave: 1, shiftCoveragePercent: 66, workloadIndex: 85 },
        { roleName: 'Staff Nurses', sanctioned: 7, present: 5, onLeave: 2, shiftCoveragePercent: 71, workloadIndex: 80 },
        { roleName: 'Pharmacists', sanctioned: 2, present: 2, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 75 },
        { roleName: 'Lab Technicians', sanctioned: 3, present: 2, onLeave: 1, shiftCoveragePercent: 66, workloadIndex: 78 },
        { roleName: 'ANM / Health Workers', sanctioned: 5, present: 5, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 70 }
      ],
    },
    equipment: [
      { id: 'eq-1', name: 'High-Flow Oxygen Concentrators', totalUnits: 5, operationalUnits: 4, underMaintenance: 1, lastInspectionDate: '2026-08-05', status: 'OPERATIONAL' },
      { id: 'eq-2', name: 'Automated Hematology Analyzer', totalUnits: 1, operationalUnits: 1, underMaintenance: 0, lastInspectionDate: '2026-08-11', status: 'OPERATIONAL' },
      { id: 'eq-3', name: 'Multipara Patient Monitor', totalUnits: 5, operationalUnits: 4, underMaintenance: 1, lastInspectionDate: '2026-08-08', status: 'OPERATIONAL' },
      { id: 'eq-4', name: 'Cold Chain ILR Refrigerator', totalUnits: 2, operationalUnits: 2, underMaintenance: 0, lastInspectionDate: '2026-08-17', status: 'OPERATIONAL' }
    ],
    diseaseTrends: [
      { category: 'Dengue / Vector-borne', casesToday: 38, casesLastWeekAvg: 16, growthPercentage: 137, isAnomaly: true },
      { category: 'Acute Respiratory Infections', casesToday: 55, casesLastWeekAvg: 48, growthPercentage: 14, isAnomaly: false },
      { category: 'Gastrointestinal / Waterborne', casesToday: 36, casesLastWeekAvg: 30, growthPercentage: 20, isAnomaly: false },
      { category: 'Cardiovascular / Diabetes NCD', casesToday: 48, casesLastWeekAvg: 45, growthPercentage: 6, isAnomaly: false },
      { category: 'Maternal & Child Health', casesToday: 26, casesLastWeekAvg: 25, growthPercentage: 4, isAnomaly: false }
    ],
    environmentalFactors: {
      temperatureC: 33.1,
      rainfallMm: 36.0,
      floodRiskIndex: 45,
      dengueVectorRisk: 'HIGH',
      airQualityIndex: 68,
    },
    lastSyncedAt: '2026-08-21T06:19:05Z',
    connectedWarehouseId: 'WH-VSKP-CENTRAL',
    healthScore: {
      overall: 59,
      medicineScore: 56,
      bedsScore: 52,
      staffScore: 74,
      demandPressureScore: 54,
      emergencyReadinessScore: 61,
      explanation: 'High demand pressure from sugarcane belt migrant patient influx; IV fluids and ORS running low.'
    }
  },
  {
    id: 'phc-230',
    name: 'PHC Sabbavaram',
    code: 'PHC-AP-ANKP-230',
    district: 'Anakapalli',
    state: 'Andhra Pradesh',
    pinCode: '531035',
    latitude: 17.7942,
    longitude: 83.1368,
    coveragePopulation: 29800,
    status: 'WARNING',
    dailyPatientFootfall: 142,
    footfallGrowthRate: 16,
    footfallTrend: [120, 124, 129, 133, 137, 140, 142],
    medicines: generateMedicines(false, true),
    beds: {
      totalGeneralBeds: 16,
      occupiedGeneralBeds: 12,
      totalIcuBeds: 2,
      occupiedIcuBeds: 1,
      totalOxygenBeds: 6,
      occupiedOxygenBeds: 4,
      totalPediatricBeds: 4,
      occupiedPediatricBeds: 3,
      overallOccupancyPercent: 71,
      predicted48HourOccupancyPercent: 78,
      occupancyTrend: 'RISING',
    },
    staff: {
      totalStaff: 16,
      presentStaff: 14,
      overallAttendancePercent: 87,
      peakHourDeficitDetected: false,
      peakHourShortagePercent: 0,
      fatigueIndex: 54,
      roles: [
        { roleName: 'Medical Officers (MBBS)', sanctioned: 2, present: 2, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 70 },
        { roleName: 'Staff Nurses', sanctioned: 5, present: 4, onLeave: 1, shiftCoveragePercent: 80, workloadIndex: 68 },
        { roleName: 'Pharmacists', sanctioned: 2, present: 2, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 60 },
        { roleName: 'Lab Technicians', sanctioned: 2, present: 2, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 64 },
        { roleName: 'ANM / Health Workers', sanctioned: 5, present: 4, onLeave: 1, shiftCoveragePercent: 80, workloadIndex: 62 }
      ],
    },
    equipment: [
      { id: 'eq-1', name: 'High-Flow Oxygen Concentrators', totalUnits: 3, operationalUnits: 3, underMaintenance: 0, lastInspectionDate: '2026-08-14', status: 'OPERATIONAL' },
      { id: 'eq-2', name: 'Automated Hematology Analyzer', totalUnits: 1, operationalUnits: 1, underMaintenance: 0, lastInspectionDate: '2026-08-01', status: 'OPERATIONAL' },
      { id: 'eq-3', name: 'Multipara Patient Monitor', totalUnits: 3, operationalUnits: 3, underMaintenance: 0, lastInspectionDate: '2026-08-10', status: 'OPERATIONAL' },
      { id: 'eq-4', name: 'Cold Chain ILR Refrigerator', totalUnits: 1, operationalUnits: 1, underMaintenance: 0, lastInspectionDate: '2026-08-19', status: 'OPERATIONAL' }
    ],
    diseaseTrends: [
      { category: 'Dengue / Vector-borne', casesToday: 18, casesLastWeekAvg: 11, growthPercentage: 63, isAnomaly: false },
      { category: 'Acute Respiratory Infections', casesToday: 38, casesLastWeekAvg: 34, growthPercentage: 11, isAnomaly: false },
      { category: 'Gastrointestinal / Waterborne', casesToday: 24, casesLastWeekAvg: 21, growthPercentage: 14, isAnomaly: false },
      { category: 'Cardiovascular / Diabetes NCD', casesToday: 32, casesLastWeekAvg: 30, growthPercentage: 6, isAnomaly: false },
      { category: 'Maternal & Child Health', casesToday: 18, casesLastWeekAvg: 17, growthPercentage: 5, isAnomaly: false }
    ],
    environmentalFactors: {
      temperatureC: 32.6,
      rainfallMm: 22.0,
      floodRiskIndex: 30,
      dengueVectorRisk: 'MEDIUM',
      airQualityIndex: 62,
    },
    lastSyncedAt: '2026-08-21T06:17:44Z',
    connectedWarehouseId: 'WH-VSKP-CENTRAL',
    healthScore: {
      overall: 68,
      medicineScore: 64,
      bedsScore: 72,
      staffScore: 84,
      demandPressureScore: 68,
      emergencyReadinessScore: 70,
      explanation: 'Stable baseline, slight uptick in febrile cases. Reorder triggers initiated for Azithromycin and ORS.'
    }
  },
  {
    id: 'phc-302',
    name: 'PHC Vijayawada Rural (Gunadala)',
    code: 'PHC-AP-KRSN-302',
    district: 'NTR / Krishna',
    state: 'Andhra Pradesh',
    pinCode: '520004',
    latitude: 16.5168,
    longitude: 80.6558,
    coveragePopulation: 61000,
    status: 'WARNING',
    dailyPatientFootfall: 280,
    footfallGrowthRate: 14,
    footfallTrend: [240, 248, 256, 262, 270, 275, 280],
    medicines: generateMedicines(false, true),
    beds: {
      totalGeneralBeds: 30,
      occupiedGeneralBeds: 24,
      totalIcuBeds: 4,
      occupiedIcuBeds: 3,
      totalOxygenBeds: 14,
      occupiedOxygenBeds: 10,
      totalPediatricBeds: 10,
      occupiedPediatricBeds: 8,
      overallOccupancyPercent: 78,
      predicted48HourOccupancyPercent: 84,
      occupancyTrend: 'RISING',
    },
    staff: {
      totalStaff: 26,
      presentStaff: 23,
      overallAttendancePercent: 88,
      peakHourDeficitDetected: false,
      peakHourShortagePercent: 0,
      fatigueIndex: 62,
      roles: [
        { roleName: 'Medical Officers (MBBS)', sanctioned: 4, present: 3, onLeave: 1, shiftCoveragePercent: 75, workloadIndex: 75 },
        { roleName: 'Staff Nurses', sanctioned: 9, present: 8, onLeave: 1, shiftCoveragePercent: 88, workloadIndex: 72 },
        { roleName: 'Pharmacists', sanctioned: 3, present: 3, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 70 },
        { roleName: 'Lab Technicians', sanctioned: 4, present: 3, onLeave: 1, shiftCoveragePercent: 75, workloadIndex: 74 },
        { roleName: 'ANM / Health Workers', sanctioned: 6, present: 6, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 68 }
      ],
    },
    equipment: [
      { id: 'eq-1', name: 'High-Flow Oxygen Concentrators', totalUnits: 8, operationalUnits: 8, underMaintenance: 0, lastInspectionDate: '2026-08-16', status: 'OPERATIONAL' },
      { id: 'eq-2', name: 'Automated Hematology Analyzer', totalUnits: 2, operationalUnits: 2, underMaintenance: 0, lastInspectionDate: '2026-08-17', status: 'OPERATIONAL' },
      { id: 'eq-3', name: 'Multipara Patient Monitor', totalUnits: 8, operationalUnits: 7, underMaintenance: 1, lastInspectionDate: '2026-08-11', status: 'OPERATIONAL' },
      { id: 'eq-4', name: 'Cold Chain ILR Refrigerator', totalUnits: 3, operationalUnits: 3, underMaintenance: 0, lastInspectionDate: '2026-08-20', status: 'OPERATIONAL' }
    ],
    diseaseTrends: [
      { category: 'Dengue / Vector-borne', casesToday: 24, casesLastWeekAvg: 20, growthPercentage: 20, isAnomaly: false },
      { category: 'Acute Respiratory Infections', casesToday: 72, casesLastWeekAvg: 65, growthPercentage: 10, isAnomaly: false },
      { category: 'Gastrointestinal / Waterborne', casesToday: 48, casesLastWeekAvg: 42, growthPercentage: 14, isAnomaly: false },
      { category: 'Cardiovascular / Diabetes NCD', casesToday: 68, casesLastWeekAvg: 64, growthPercentage: 6, isAnomaly: false },
      { category: 'Maternal & Child Health', casesToday: 38, casesLastWeekAvg: 36, growthPercentage: 5, isAnomaly: false }
    ],
    environmentalFactors: {
      temperatureC: 34.2,
      rainfallMm: 18.0,
      floodRiskIndex: 35,
      dengueVectorRisk: 'MEDIUM',
      airQualityIndex: 82,
    },
    lastSyncedAt: '2026-08-21T06:21:00Z',
    connectedWarehouseId: 'WH-KRSN-CENTRAL',
    healthScore: {
      overall: 73,
      medicineScore: 70,
      bedsScore: 74,
      staffScore: 88,
      demandPressureScore: 72,
      emergencyReadinessScore: 76,
      explanation: 'High traffic urban periphery PHC. Stable supply chain connection to District Warehouse.'
    }
  },
  {
    id: 'phc-308',
    name: 'PHC Kankipadu',
    code: 'PHC-AP-KRSN-308',
    district: 'Krishna',
    state: 'Andhra Pradesh',
    pinCode: '521151',
    latitude: 16.4250,
    longitude: 80.7680,
    coveragePopulation: 34500,
    status: 'HEALTHY',
    dailyPatientFootfall: 125,
    footfallGrowthRate: 2,
    footfallTrend: [120, 122, 128, 124, 126, 123, 125],
    medicines: generateMedicines(false, false),
    beds: {
      totalGeneralBeds: 18,
      occupiedGeneralBeds: 8,
      totalIcuBeds: 2,
      occupiedIcuBeds: 0,
      totalOxygenBeds: 6,
      occupiedOxygenBeds: 1,
      totalPediatricBeds: 6,
      occupiedPediatricBeds: 2,
      overallOccupancyPercent: 34,
      predicted48HourOccupancyPercent: 38,
      occupancyTrend: 'STABLE',
    },
    staff: {
      totalStaff: 17,
      presentStaff: 16,
      overallAttendancePercent: 94,
      peakHourDeficitDetected: false,
      peakHourShortagePercent: 0,
      fatigueIndex: 35,
      roles: [
        { roleName: 'Medical Officers (MBBS)', sanctioned: 2, present: 2, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 48 },
        { roleName: 'Staff Nurses', sanctioned: 5, present: 5, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 42 },
        { roleName: 'Pharmacists', sanctioned: 2, present: 2, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 40 },
        { roleName: 'Lab Technicians', sanctioned: 3, present: 3, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 45 },
        { roleName: 'ANM / Health Workers', sanctioned: 5, present: 4, onLeave: 1, shiftCoveragePercent: 80, workloadIndex: 46 }
      ],
    },
    equipment: [
      { id: 'eq-1', name: 'High-Flow Oxygen Concentrators', totalUnits: 4, operationalUnits: 4, underMaintenance: 0, lastInspectionDate: '2026-08-15', status: 'OPERATIONAL' },
      { id: 'eq-2', name: 'Automated Hematology Analyzer', totalUnits: 1, operationalUnits: 1, underMaintenance: 0, lastInspectionDate: '2026-08-16', status: 'OPERATIONAL' },
      { id: 'eq-3', name: 'Multipara Patient Monitor', totalUnits: 4, operationalUnits: 4, underMaintenance: 0, lastInspectionDate: '2026-08-12', status: 'OPERATIONAL' },
      { id: 'eq-4', name: 'Cold Chain ILR Refrigerator', totalUnits: 2, operationalUnits: 2, underMaintenance: 0, lastInspectionDate: '2026-08-18', status: 'OPERATIONAL' }
    ],
    diseaseTrends: [
      { category: 'Dengue / Vector-borne', casesToday: 5, casesLastWeekAvg: 6, growthPercentage: -16, isAnomaly: false },
      { category: 'Acute Respiratory Infections', casesToday: 30, casesLastWeekAvg: 32, growthPercentage: -6, isAnomaly: false },
      { category: 'Gastrointestinal / Waterborne', casesToday: 18, casesLastWeekAvg: 20, growthPercentage: -10, isAnomaly: false },
      { category: 'Cardiovascular / Diabetes NCD', casesToday: 35, casesLastWeekAvg: 34, growthPercentage: 2, isAnomaly: false },
      { category: 'Maternal & Child Health', casesToday: 16, casesLastWeekAvg: 16, growthPercentage: 0, isAnomaly: false }
    ],
    environmentalFactors: {
      temperatureC: 33.8,
      rainfallMm: 8.0,
      floodRiskIndex: 15,
      dengueVectorRisk: 'LOW',
      airQualityIndex: 52,
    },
    lastSyncedAt: '2026-08-21T06:19:50Z',
    connectedWarehouseId: 'WH-KRSN-CENTRAL',
    healthScore: {
      overall: 90,
      medicineScore: 94,
      bedsScore: 92,
      staffScore: 94,
      demandPressureScore: 92,
      emergencyReadinessScore: 91,
      explanation: 'Healthy inventory buffer. Ideal donor node for Krishna and NTR district redistribution.'
    }
  },
  {
    id: 'phc-412',
    name: 'PHC Mangalagiri Rural',
    code: 'PHC-AP-GNTR-412',
    district: 'Guntur',
    state: 'Andhra Pradesh',
    pinCode: '522503',
    latitude: 16.4300,
    longitude: 80.5700,
    coveragePopulation: 42000,
    status: 'HEALTHY',
    dailyPatientFootfall: 155,
    footfallGrowthRate: 5,
    footfallTrend: [142, 146, 149, 150, 153, 154, 155],
    medicines: generateMedicines(false, false),
    beds: {
      totalGeneralBeds: 20,
      occupiedGeneralBeds: 10,
      totalIcuBeds: 2,
      occupiedIcuBeds: 1,
      totalOxygenBeds: 8,
      occupiedOxygenBeds: 3,
      totalPediatricBeds: 6,
      occupiedPediatricBeds: 2,
      overallOccupancyPercent: 44,
      predicted48HourOccupancyPercent: 48,
      occupancyTrend: 'STABLE',
    },
    staff: {
      totalStaff: 19,
      presentStaff: 18,
      overallAttendancePercent: 94,
      peakHourDeficitDetected: false,
      peakHourShortagePercent: 0,
      fatigueIndex: 40,
      roles: [
        { roleName: 'Medical Officers (MBBS)', sanctioned: 3, present: 3, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 52 },
        { roleName: 'Staff Nurses', sanctioned: 6, present: 6, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 48 },
        { roleName: 'Pharmacists', sanctioned: 2, present: 2, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 45 },
        { roleName: 'Lab Technicians', sanctioned: 3, present: 2, onLeave: 1, shiftCoveragePercent: 66, workloadIndex: 55 },
        { roleName: 'ANM / Health Workers', sanctioned: 5, present: 5, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 50 }
      ],
    },
    equipment: [
      { id: 'eq-1', name: 'High-Flow Oxygen Concentrators', totalUnits: 5, operationalUnits: 5, underMaintenance: 0, lastInspectionDate: '2026-08-14', status: 'OPERATIONAL' },
      { id: 'eq-2', name: 'Automated Hematology Analyzer', totalUnits: 1, operationalUnits: 1, underMaintenance: 0, lastInspectionDate: '2026-08-15', status: 'OPERATIONAL' },
      { id: 'eq-3', name: 'Multipara Patient Monitor', totalUnits: 5, operationalUnits: 5, underMaintenance: 0, lastInspectionDate: '2026-08-11', status: 'OPERATIONAL' },
      { id: 'eq-4', name: 'Cold Chain ILR Refrigerator', totalUnits: 2, operationalUnits: 2, underMaintenance: 0, lastInspectionDate: '2026-08-17', status: 'OPERATIONAL' }
    ],
    diseaseTrends: [
      { category: 'Dengue / Vector-borne', casesToday: 8, casesLastWeekAvg: 9, growthPercentage: -11, isAnomaly: false },
      { category: 'Acute Respiratory Infections', casesToday: 42, casesLastWeekAvg: 40, growthPercentage: 5, isAnomaly: false },
      { category: 'Gastrointestinal / Waterborne', casesToday: 26, casesLastWeekAvg: 25, growthPercentage: 4, isAnomaly: false },
      { category: 'Cardiovascular / Diabetes NCD', casesToday: 44, casesLastWeekAvg: 42, growthPercentage: 4, isAnomaly: false },
      { category: 'Maternal & Child Health', casesToday: 22, casesLastWeekAvg: 21, growthPercentage: 4, isAnomaly: false }
    ],
    environmentalFactors: {
      temperatureC: 34.0,
      rainfallMm: 10.0,
      floodRiskIndex: 18,
      dengueVectorRisk: 'LOW',
      airQualityIndex: 60,
    },
    lastSyncedAt: '2026-08-21T06:19:15Z',
    connectedWarehouseId: 'WH-GNTR-CENTRAL',
    healthScore: {
      overall: 88,
      medicineScore: 92,
      bedsScore: 89,
      staffScore: 94,
      demandPressureScore: 88,
      emergencyReadinessScore: 90,
      explanation: 'Optimal operational readiness. Close proximity to AIIMS Mangalagiri facilitates seamless tertiary referral.'
    }
  },
  {
    id: 'phc-501',
    name: 'PHC Tirupati Rural (Chandragiri)',
    code: 'PHC-AP-TIRU-501',
    district: 'Tirupati / Chittoor',
    state: 'Andhra Pradesh',
    pinCode: '517101',
    latitude: 13.5850,
    longitude: 79.3150,
    coveragePopulation: 58000,
    status: 'HIGH',
    dailyPatientFootfall: 265,
    footfallGrowthRate: 26,
    footfallTrend: [210, 218, 228, 238, 246, 255, 265],
    medicines: generateMedicines(false, true),
    beds: {
      totalGeneralBeds: 26,
      occupiedGeneralBeds: 23,
      totalIcuBeds: 4,
      occupiedIcuBeds: 3,
      totalOxygenBeds: 12,
      occupiedOxygenBeds: 10,
      totalPediatricBeds: 8,
      occupiedPediatricBeds: 7,
      overallOccupancyPercent: 86,
      predicted48HourOccupancyPercent: 93,
      occupancyTrend: 'RISING',
    },
    staff: {
      totalStaff: 24,
      presentStaff: 18,
      overallAttendancePercent: 75,
      peakHourDeficitDetected: true,
      peakHourShortagePercent: 30,
      fatigueIndex: 78,
      roles: [
        { roleName: 'Medical Officers (MBBS)', sanctioned: 4, present: 3, onLeave: 1, shiftCoveragePercent: 75, workloadIndex: 88 },
        { roleName: 'Staff Nurses', sanctioned: 8, present: 6, onLeave: 2, shiftCoveragePercent: 75, workloadIndex: 82 },
        { roleName: 'Pharmacists', sanctioned: 3, present: 2, onLeave: 1, shiftCoveragePercent: 66, workloadIndex: 80 },
        { roleName: 'Lab Technicians', sanctioned: 3, present: 2, onLeave: 1, shiftCoveragePercent: 66, workloadIndex: 79 },
        { roleName: 'ANM / Health Workers', sanctioned: 6, present: 5, onLeave: 1, shiftCoveragePercent: 83, workloadIndex: 74 }
      ],
    },
    equipment: [
      { id: 'eq-1', name: 'High-Flow Oxygen Concentrators', totalUnits: 6, operationalUnits: 5, underMaintenance: 1, lastInspectionDate: '2026-08-08', status: 'OPERATIONAL' },
      { id: 'eq-2', name: 'Automated Hematology Analyzer', totalUnits: 1, operationalUnits: 1, underMaintenance: 0, lastInspectionDate: '2026-08-10', status: 'OPERATIONAL' },
      { id: 'eq-3', name: 'Multipara Patient Monitor', totalUnits: 6, operationalUnits: 5, underMaintenance: 1, lastInspectionDate: '2026-08-07', status: 'OPERATIONAL' },
      { id: 'eq-4', name: 'Cold Chain ILR Refrigerator', totalUnits: 2, operationalUnits: 2, underMaintenance: 0, lastInspectionDate: '2026-08-15', status: 'OPERATIONAL' }
    ],
    diseaseTrends: [
      { category: 'Dengue / Vector-borne', casesToday: 32, casesLastWeekAvg: 18, growthPercentage: 77, isAnomaly: true },
      { category: 'Acute Respiratory Infections', casesToday: 68, casesLastWeekAvg: 58, growthPercentage: 17, isAnomaly: false },
      { category: 'Gastrointestinal / Waterborne', casesToday: 45, casesLastWeekAvg: 38, growthPercentage: 18, isAnomaly: false },
      { category: 'Cardiovascular / Diabetes NCD', casesToday: 56, casesLastWeekAvg: 52, growthPercentage: 7, isAnomaly: false },
      { category: 'Maternal & Child Health', casesToday: 32, casesLastWeekAvg: 30, growthPercentage: 6, isAnomaly: false }
    ],
    environmentalFactors: {
      temperatureC: 31.5,
      rainfallMm: 28.0,
      floodRiskIndex: 40,
      dengueVectorRisk: 'HIGH',
      airQualityIndex: 64,
    },
    lastSyncedAt: '2026-08-21T06:18:55Z',
    connectedWarehouseId: 'WH-TIRU-CENTRAL',
    healthScore: {
      overall: 58,
      medicineScore: 54,
      bedsScore: 50,
      staffScore: 70,
      demandPressureScore: 55,
      emergencyReadinessScore: 58,
      explanation: 'Heavy pilgrim transit footfall triggering high consumption of analgesics and anti-diabetic formulations.'
    }
  },
  {
    id: 'phc-605',
    name: 'PHC Kurnool Rural (Kallur)',
    code: 'PHC-AP-KRNL-605',
    district: 'Kurnool',
    state: 'Andhra Pradesh',
    pinCode: '518003',
    latitude: 15.8281,
    longitude: 78.0373,
    coveragePopulation: 51000,
    status: 'WARNING',
    dailyPatientFootfall: 195,
    footfallGrowthRate: 12,
    footfallTrend: [170, 174, 180, 184, 188, 192, 195],
    medicines: generateMedicines(false, true),
    beds: {
      totalGeneralBeds: 24,
      occupiedGeneralBeds: 17,
      totalIcuBeds: 3,
      occupiedIcuBeds: 2,
      totalOxygenBeds: 10,
      occupiedOxygenBeds: 7,
      totalPediatricBeds: 6,
      occupiedPediatricBeds: 4,
      overallOccupancyPercent: 69,
      predicted48HourOccupancyPercent: 74,
      occupancyTrend: 'STABLE',
    },
    staff: {
      totalStaff: 21,
      presentStaff: 19,
      overallAttendancePercent: 90,
      peakHourDeficitDetected: false,
      peakHourShortagePercent: 0,
      fatigueIndex: 52,
      roles: [
        { roleName: 'Medical Officers (MBBS)', sanctioned: 3, present: 3, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 68 },
        { roleName: 'Staff Nurses', sanctioned: 7, present: 6, onLeave: 1, shiftCoveragePercent: 85, workloadIndex: 65 },
        { roleName: 'Pharmacists', sanctioned: 2, present: 2, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 62 },
        { roleName: 'Lab Technicians', sanctioned: 3, present: 3, onLeave: 0, shiftCoveragePercent: 100, workloadIndex: 60 },
        { roleName: 'ANM / Health Workers', sanctioned: 6, present: 5, onLeave: 1, shiftCoveragePercent: 83, workloadIndex: 64 }
      ],
    },
    equipment: [
      { id: 'eq-1', name: 'High-Flow Oxygen Concentrators', totalUnits: 5, operationalUnits: 5, underMaintenance: 0, lastInspectionDate: '2026-08-11', status: 'OPERATIONAL' },
      { id: 'eq-2', name: 'Automated Hematology Analyzer', totalUnits: 1, operationalUnits: 1, underMaintenance: 0, lastInspectionDate: '2026-08-13', status: 'OPERATIONAL' },
      { id: 'eq-3', name: 'Multipara Patient Monitor', totalUnits: 5, operationalUnits: 4, underMaintenance: 1, lastInspectionDate: '2026-08-06', status: 'OPERATIONAL' },
      { id: 'eq-4', name: 'Cold Chain ILR Refrigerator', totalUnits: 2, operationalUnits: 2, underMaintenance: 0, lastInspectionDate: '2026-08-19', status: 'OPERATIONAL' }
    ],
    diseaseTrends: [
      { category: 'Dengue / Vector-borne', casesToday: 14, casesLastWeekAvg: 12, growthPercentage: 16, isAnomaly: false },
      { category: 'Acute Respiratory Infections', casesToday: 52, casesLastWeekAvg: 48, growthPercentage: 8, isAnomaly: false },
      { category: 'Gastrointestinal / Waterborne', casesToday: 38, casesLastWeekAvg: 34, growthPercentage: 11, isAnomaly: false },
      { category: 'Cardiovascular / Diabetes NCD', casesToday: 52, casesLastWeekAvg: 50, growthPercentage: 4, isAnomaly: false },
      { category: 'Maternal & Child Health', casesToday: 24, casesLastWeekAvg: 23, growthPercentage: 4, isAnomaly: false }
    ],
    environmentalFactors: {
      temperatureC: 36.2,
      rainfallMm: 4.0,
      floodRiskIndex: 10,
      dengueVectorRisk: 'LOW',
      airQualityIndex: 65,
    },
    lastSyncedAt: '2026-08-21T06:17:30Z',
    connectedWarehouseId: 'WH-KRNL-CENTRAL',
    healthScore: {
      overall: 71,
      medicineScore: 68,
      bedsScore: 75,
      staffScore: 88,
      demandPressureScore: 74,
      emergencyReadinessScore: 75,
      explanation: 'Rayalaseema arid zone center. High heatwave vulnerability; ORS and electrolyte buffers monitored.'
    }
  }
];

// Initial Anomaly Outbreaks
export const INITIAL_ANOMALIES: OutbreakAnomaly[] = [
  {
    id: 'anom-1',
    phcId: 'phc-204',
    phcName: 'PHC Bheemunipatnam (Bheemili)',
    district: 'Visakhapatnam',
    diseaseCategory: 'Dengue / Vector-borne',
    baselineCasesPerDay: 20,
    currentCasesPerDay: 58,
    surgeFactor: 2.9,
    confidenceScore: 94,
    detectedAt: '2026-08-21T04:30:00Z',
    severity: 'CRITICAL',
    trend: 'RAPIDLY_ACCELERATING',
    recommendedInvestigation: 'Deploy District Vector Control Taskforce to coastal fishing hamlets in Tagarapuvalasa and Ward 3. Initiate larvicidal fogging and community fever screening.',
    countermeasures: [
      'Pre-position 2,000 units NS1 Antigen kits from Visakhapatnam Central Warehouse',
      'Mobilize 1,500 units IV Ringer Lactate and Paracetamol from PHC Anandapuram',
      'Activate 10 emergency pediatric isolation beds at Community Health Centre',
      'Issue vector prevention bulletin in Telugu via Grama Ward Sachivalayam'
    ]
  },
  {
    id: 'anom-2',
    phcId: 'phc-218',
    phcName: 'PHC Anakapalle Rural',
    district: 'Anakapalli',
    diseaseCategory: 'Dengue / Vector-borne',
    baselineCasesPerDay: 16,
    currentCasesPerDay: 38,
    surgeFactor: 2.37,
    confidenceScore: 89,
    detectedAt: '2026-08-21T05:15:00Z',
    severity: 'HIGH',
    trend: 'RAPIDLY_ACCELERATING',
    recommendedInvestigation: 'Investigate stagnant runoff near Jaggery market yards and residential drains. Screen sugarcane mill worker clusters.',
    countermeasures: [
      'Expedite 800 units Doxycycline and ORS redistribution',
      'Double daily fever outpatient counter capacity from 08:00 to 14:00'
    ]
  }
];

// Initial AI Redistribution Recommendations
export const INITIAL_REDISTRIBUTIONS: RedistributionRecommendation[] = [
  {
    id: 'redist-101',
    sourcePhcId: 'phc-211',
    sourcePhcName: 'PHC Anandapuram',
    targetPhcId: 'phc-204',
    targetPhcName: 'PHC Bheemunipatnam (Bheemili)',
    medicineId: 'med-1-par',
    medicineName: 'Paracetamol 500mg Tablets',
    quantity: 2000,
    unit: 'tablets',
    distanceKm: 14.2,
    estimatedDeliveryHours: 0.8,
    estimatedCostInr: 350,
    emergencyPriority: 'CRITICAL',
    riskReductionPercent: 78,
    reason: 'PHC Bheemili is at 1.8 days of stock with a 190% dengue fever surge; PHC Anandapuram holds 28 days of surplus inventory.',
    urgencyExplanation: [
      'PHC-204 inventory depletion predicted in 42 hours',
      'PHC-211 maintains 3.2x safety threshold even after 2,000 unit transfer',
      'Direct highway corridor NH-16 provides rapid 45-minute EV-van transit',
      'Avoids acute stock-out during weekend outpatient surge'
    ],
    status: 'RECOMMENDED',
    createdAt: '2026-08-21T05:45:00Z'
  },
  {
    id: 'redist-102',
    sourcePhcId: 'phc-211',
    sourcePhcName: 'PHC Anandapuram',
    targetPhcId: 'phc-204',
    targetPhcName: 'PHC Bheemunipatnam (Bheemili)',
    medicineId: 'med-5-iv',
    medicineName: 'IV Ringer Lactate 500ml',
    quantity: 400,
    unit: 'bottles',
    distanceKm: 14.2,
    estimatedDeliveryHours: 0.8,
    estimatedCostInr: 600,
    emergencyPriority: 'CRITICAL',
    riskReductionPercent: 84,
    reason: 'Critical dengue thrombocytopenia/hydration requirement. PHC-204 only has 1.5 days supply remaining.',
    urgencyExplanation: [
      'Hydration therapy critical for 23 admitted dengue patients',
      'Target node stock-out inevitable without intervention',
      'Emergency ambulance cold-box dispatch authorized'
    ],
    status: 'RECOMMENDED',
    createdAt: '2026-08-21T05:46:00Z'
  },
  {
    id: 'redist-103',
    sourcePhcId: 'phc-308',
    sourcePhcName: 'PHC Kankipadu',
    targetPhcId: 'phc-302',
    targetPhcName: 'PHC Vijayawada Rural (Gunadala)',
    medicineId: 'med-4-ors',
    medicineName: 'Oral Rehydration Salts (ORS) 21.8g Sachet',
    quantity: 1500,
    unit: 'sachets',
    distanceKm: 16.8,
    estimatedDeliveryHours: 1.1,
    estimatedCostInr: 420,
    emergencyPriority: 'HIGH',
    riskReductionPercent: 65,
    reason: 'Suburban patient influx at Gunadala has increased consumption 2.1x; Kankipadu holds 34 days of surplus sachets.',
    urgencyExplanation: [
      'Gunadala safety buffer breach projected within 5 days',
      'Kankipadu maintains comfortable 22-day runway post transfer'
    ],
    status: 'RECOMMENDED',
    createdAt: '2026-08-21T06:00:00Z'
  }
];

// Initial Alerts
export const INITIAL_ALERTS: AlertItem[] = [
  {
    id: 'alt-1',
    severity: 'CRITICAL',
    status: 'ACTIVE',
    title: 'Imminent Stock-Out: IV Ringer Lactate & Paracetamol',
    phcId: 'phc-204',
    phcName: 'PHC Bheemunipatnam (Bheemili)',
    district: 'Visakhapatnam',
    category: 'MEDICINE_SHORTAGE',
    description: 'Inventory levels for critical fever & hydration lines have dropped below 48 hours of expected consumption velocity.',
    rootCauses: [
      'Patient footfall surged +37% in 48 hours',
      'Dengue cases increased from 20/day baseline to 58/day',
      'Scheduled weekly warehouse truck delayed by 18 hours due to highway repair'
    ],
    recommendedAction: 'Authorize AI Redistribution Plan REDIST-101 and REDIST-102 from PHC Anandapuram immediately.',
    timestamp: '2026-08-21T05:48:00Z'
  },
  {
    id: 'alt-2',
    severity: 'CRITICAL',
    status: 'ACTIVE',
    title: 'Severe Bed Occupancy (93%) with ICU Saturation',
    phcId: 'phc-204',
    phcName: 'PHC Bheemunipatnam (Bheemili)',
    district: 'Visakhapatnam',
    category: 'BED_CRISIS',
    description: 'General ward has only 1 bed free and all 4 ICU beds are occupied. Predicted 48-hour occupancy is 98%.',
    rootCauses: [
      'Prolonged inpatient stay for severe viral febrile cases',
      'No step-down isolation ward available locally'
    ],
    recommendedAction: 'Reroute incoming moderate cases to PHC Anandapuram (36% occupancy) and District Hospital King George Hospital.',
    timestamp: '2026-08-21T05:30:00Z'
  },
  {
    id: 'alt-3',
    severity: 'HIGH',
    status: 'ACTIVE',
    title: 'Staffing Deficit: 38% Peak Hour Medical Officer Shortage',
    phcId: 'phc-204',
    phcName: 'PHC Bheemunipatnam (Bheemili)',
    district: 'Visakhapatnam',
    category: 'STAFF_DEFICIT',
    description: '2 of 4 Medical Officers on emergency medical leave; peak outpatient queue exceeding 45 minutes.',
    rootCauses: [
      'Medical staff fever illness cluster',
      'Heavy outpatient footfall between 09:00 - 13:00'
    ],
    recommendedAction: 'Mobilize 1 Medical Officer from PHC Anandapuram on temporary 3-day mutual aid duty.',
    timestamp: '2026-08-21T05:10:00Z'
  },
  {
    id: 'alt-4',
    severity: 'INFO',
    status: 'ACTIVE',
    title: 'Near-Expiry Stock Alert: Doxycycline 100mg (1,500 units)',
    phcId: 'phc-204',
    phcName: 'PHC Bheemunipatnam (Bheemili)',
    district: 'Visakhapatnam',
    category: 'EXPIRY_RISK',
    description: 'Batch DOX-2026-I07 expires in 15 days (2026-09-05). Current consumption will consume 100% of stock before expiry.',
    rootCauses: [
      'High consumption velocity currently salvaging batch without wastage'
    ],
    recommendedAction: 'Dispense batch with priority (FEFO protocol active).',
    timestamp: '2026-08-21T04:00:00Z'
  }
];

// Initial Federated Learning Rounds (Simulated)
export const INITIAL_FEDERATED_ROUNDS: FederatedRoundMetric[] = [
  {
    roundNumber: 1,
    participatingNodes: 8,
    globalModelAccuracy: 82.4,
    avgLocalLoss: 0.482,
    privacyEpsilon: 0.25,
    communicationBandwidthKb: 142,
    rawPatientDataTransferredBytes: 0,
    timestamp: '2026-08-19T10:00:00Z',
    convergenceStatus: 'TRAINING'
  },
  {
    roundNumber: 2,
    participatingNodes: 8,
    globalModelAccuracy: 86.8,
    avgLocalLoss: 0.364,
    privacyEpsilon: 0.50,
    communicationBandwidthKb: 140,
    rawPatientDataTransferredBytes: 0,
    timestamp: '2026-08-19T22:00:00Z',
    convergenceStatus: 'TRAINING'
  },
  {
    roundNumber: 3,
    participatingNodes: 8,
    globalModelAccuracy: 90.1,
    avgLocalLoss: 0.281,
    privacyEpsilon: 0.75,
    communicationBandwidthKb: 144,
    rawPatientDataTransferredBytes: 0,
    timestamp: '2026-08-20T10:00:00Z',
    convergenceStatus: 'TRAINING'
  },
  {
    roundNumber: 4,
    participatingNodes: 8,
    globalModelAccuracy: 93.5,
    avgLocalLoss: 0.210,
    privacyEpsilon: 1.00,
    communicationBandwidthKb: 138,
    rawPatientDataTransferredBytes: 0,
    timestamp: '2026-08-20T22:00:00Z',
    convergenceStatus: 'CONVERGING'
  },
  {
    roundNumber: 5,
    participatingNodes: 8,
    globalModelAccuracy: 95.8,
    avgLocalLoss: 0.165,
    privacyEpsilon: 1.25,
    communicationBandwidthKb: 141,
    rawPatientDataTransferredBytes: 0,
    timestamp: '2026-08-21T05:00:00Z',
    convergenceStatus: 'OPTIMAL'
  }
];

export const INITIAL_FEDERATED_NODES: FederatedNodeStatus[] = [
  { id: 'fn-vskp', name: 'Visakhapatnam District Aggregator', district: 'Visakhapatnam', localDatasetSize: 14200, localAccuracy: 96.1, localLoss: 0.158, lastGradientSentAt: '2026-08-21T05:00:00Z', status: 'ONLINE_SYNCED', differentialPrivacyNoiseLevel: 0.04 },
  { id: 'fn-ankp', name: 'Anakapalli District Aggregator', district: 'Anakapalli', localDatasetSize: 9800, localAccuracy: 94.8, localLoss: 0.172, lastGradientSentAt: '2026-08-21T05:00:00Z', status: 'ONLINE_SYNCED', differentialPrivacyNoiseLevel: 0.04 },
  { id: 'fn-krsn', name: 'Krishna District Aggregator', district: 'Krishna', localDatasetSize: 16500, localAccuracy: 96.4, localLoss: 0.151, lastGradientSentAt: '2026-08-21T05:00:00Z', status: 'ONLINE_SYNCED', differentialPrivacyNoiseLevel: 0.04 },
  { id: 'fn-gntr', name: 'Guntur District Aggregator', district: 'Guntur', localDatasetSize: 18200, localAccuracy: 95.9, localLoss: 0.160, lastGradientSentAt: '2026-08-21T05:00:00Z', status: 'ONLINE_SYNCED', differentialPrivacyNoiseLevel: 0.04 },
  { id: 'fn-tiru', name: 'Tirupati District Aggregator', district: 'Tirupati', localDatasetSize: 12400, localAccuracy: 95.2, localLoss: 0.168, lastGradientSentAt: '2026-08-21T05:00:00Z', status: 'ONLINE_SYNCED', differentialPrivacyNoiseLevel: 0.04 },
  { id: 'fn-krnl', name: 'Kurnool District Aggregator', district: 'Kurnool', localDatasetSize: 11100, localAccuracy: 94.5, localLoss: 0.179, lastGradientSentAt: '2026-08-21T05:00:00Z', status: 'ONLINE_SYNCED', differentialPrivacyNoiseLevel: 0.04 },
  { id: 'fn-egod', name: 'East Godavari Aggregator', district: 'East Godavari', localDatasetSize: 15300, localAccuracy: 96.0, localLoss: 0.155, lastGradientSentAt: '2026-08-21T05:00:00Z', status: 'ONLINE_SYNCED', differentialPrivacyNoiseLevel: 0.04 },
  { id: 'fn-sklm', name: 'Srikakulam Aggregator', district: 'Srikakulam', localDatasetSize: 8900, localAccuracy: 94.1, localLoss: 0.185, lastGradientSentAt: '2026-08-21T05:00:00Z', status: 'ONLINE_SYNCED', differentialPrivacyNoiseLevel: 0.04 }
];

export const INITIAL_BRICS_NODES: BricsCountryNode[] = [
  {
    countryCode: 'IN',
    countryName: 'India',
    flagEmoji: '🇮🇳',
    capital: 'New Delhi',
    participatingHealthCentres: 28450,
    localModelVersion: 'IN-HEALTH-FED-v4.2',
    localAccuracyPercent: 96.2,
    differentialPrivacyBudgetSpent: 1.45,
    localDataEncrypted: true,
    privacyStatus: 'ZERO_DATA_SHARED_ENCLAVE_VERIFIED',
    primarySurveillanceFocus: 'Vector-Borne (Dengue/Malaria) & Insulin Supply Chains',
    lastWeightSyncAt: '2026-08-21T04:30:00Z'
  },
  {
    countryCode: 'BR',
    countryName: 'Brazil',
    flagEmoji: '🇧🇷',
    capital: 'Brasília (SUS Network)',
    participatingHealthCentres: 19800,
    localModelVersion: 'BR-SUS-AI-v3.8',
    localAccuracyPercent: 94.8,
    differentialPrivacyBudgetSpent: 1.62,
    localDataEncrypted: true,
    privacyStatus: 'ZERO_DATA_SHARED_ENCLAVE_VERIFIED',
    primarySurveillanceFocus: 'Arbovirus Surveillance (Zika/Chikungunya) & Tropical Cold-Chain',
    lastWeightSyncAt: '2026-08-21T03:15:00Z'
  },
  {
    countryCode: 'RU',
    countryName: 'Russia',
    flagEmoji: '🇷🇺',
    capital: 'Moscow (MinZdrav)',
    participatingHealthCentres: 14200,
    localModelVersion: 'RU-EPID-FED-v2.9',
    localAccuracyPercent: 95.1,
    differentialPrivacyBudgetSpent: 1.38,
    localDataEncrypted: true,
    privacyStatus: 'ZERO_DATA_SHARED_ENCLAVE_VERIFIED',
    primarySurveillanceFocus: 'Respiratory Pathogen Surge & Sub-Zero Supply Logistics',
    lastWeightSyncAt: '2026-08-21T02:45:00Z'
  },
  {
    countryCode: 'CN',
    countryName: 'China',
    flagEmoji: '🇨🇳',
    capital: 'Beijing (NHC Grid)',
    participatingHealthCentres: 34500,
    localModelVersion: 'CN-HEALTH-FED-v5.1',
    localAccuracyPercent: 97.4,
    differentialPrivacyBudgetSpent: 1.20,
    localDataEncrypted: true,
    privacyStatus: 'ZERO_DATA_SHARED_ENCLAVE_VERIFIED',
    primarySurveillanceFocus: 'High-Density Outbreak Modeling & Automated Multi-Hub Redistribution',
    lastWeightSyncAt: '2026-08-21T05:10:00Z'
  },
  {
    countryCode: 'ZA',
    countryName: 'South Africa',
    flagEmoji: '🇿🇦',
    capital: 'Pretoria (NHI Pilot)',
    participatingHealthCentres: 8900,
    localModelVersion: 'ZA-NHI-PREDICT-v3.1',
    localAccuracyPercent: 93.7,
    differentialPrivacyBudgetSpent: 1.75,
    localDataEncrypted: true,
    privacyStatus: 'ZERO_DATA_SHARED_ENCLAVE_VERIFIED',
    primarySurveillanceFocus: 'Tuberculosis/HIV Co-infections & Rural Mobile Clinic Routing',
    lastWeightSyncAt: '2026-08-21T01:50:00Z'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-001',
    timestamp: '2026-08-21T06:15:22Z',
    userRole: 'NATIONAL_ADMIN',
    userName: 'Dr. Y. S. Rao (Director General Health)',
    action: 'SYSTEM_STARTUP_HEALTHCHECK',
    details: 'Initiated national grid state telemetry scan across 8 districts.',
    ipAddress: '10.14.0.12',
    nodeAffected: 'NATIONAL_HUB',
    status: 'SUCCESS'
  },
  {
    id: 'log-002',
    timestamp: '2026-08-21T05:48:10Z',
    userRole: 'DISTRICT_OFFICER',
    userName: 'Dr. K. Srinivas (DMO Visakhapatnam)',
    action: 'ALERT_ESCALATION',
    details: 'Escalated PHC Bheemili medicine stock-out to CRITICAL tier.',
    ipAddress: '192.168.1.45',
    nodeAffected: 'phc-204',
    status: 'SUCCESS'
  },
  {
    id: 'log-003',
    timestamp: '2026-08-21T05:00:00Z',
    userRole: 'NATIONAL_ADMIN',
    userName: 'SYSTEM_FEDERATED_DAEMON',
    action: 'FEDERATED_ROUND_COMPLETION',
    details: 'Completed Federated Round 5. Aggregated model updates from 8 district nodes with ε=1.25 privacy guarantee. Zero raw patient records transferred.',
    ipAddress: '127.0.0.1',
    nodeAffected: 'FEDERATED_AGGREGATOR',
    status: 'SUCCESS'
  }
];
