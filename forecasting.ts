import { PHCNode, MedicineItem } from '../src/types';

export interface ForecastHorizonResult {
  horizonDays: 7 | 14 | 30 | 90;
  totalPredictedDemand: number;
  expectedDeficit: number;
  confidenceScore: number;
  stockoutProbabilityPercent: number;
  stockoutDate?: string;
  isDeficit: boolean;
}

export function generateMedicineForecast(
  phc: PHCNode,
  medicine: MedicineItem,
  environmentalMultiplier: number = 1.0
): {
  medicine: MedicineItem;
  horizons: Record<7 | 14 | 30 | 90, ForecastHorizonResult>;
  explainableFactors: string[];
} {
  const currentDailyVelocity = medicine.dailyConsumptionVelocity * environmentalMultiplier;
  const currentStock = medicine.currentStock;

  const calculateHorizon = (days: 7 | 14 | 30 | 90, growthFactor: number): ForecastHorizonResult => {
    const predictedDemand = Math.round(currentDailyVelocity * days * (1 + growthFactor));
    const expectedDeficit = Math.max(0, predictedDemand - currentStock);
    const daysUntilStockout = currentStock / Math.max(currentDailyVelocity * (1 + growthFactor * 0.5), 0.1);
    const stockoutProb = currentStock < predictedDemand ? Math.min(99, Math.round((predictedDemand - currentStock) / predictedDemand * 100 + 40)) : Math.max(5, Math.round((predictedDemand / (currentStock + 1)) * 30));

    let stockoutDate: string | undefined = undefined;
    if (daysUntilStockout <= days) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + Math.round(daysUntilStockout));
      stockoutDate = targetDate.toISOString().split('T')[0];
    }

    return {
      horizonDays: days,
      totalPredictedDemand: predictedDemand,
      expectedDeficit,
      confidenceScore: Math.max(78, Math.min(98, Math.round(96 - (days / 90) * 12))),
      stockoutProbabilityPercent: stockoutProb,
      stockoutDate,
      isDeficit: expectedDeficit > 0,
    };
  };

  const isEpidemicSurge = phc.diseaseTrends.some(d => d.isAnomaly);
  const footfallGrowth = phc.footfallGrowthRate / 100;

  const horizons = {
    7: calculateHorizon(7, footfallGrowth * 0.4),
    14: calculateHorizon(14, footfallGrowth * 0.6 + (isEpidemicSurge ? 0.15 : 0)),
    30: calculateHorizon(30, footfallGrowth * 0.8 + (isEpidemicSurge ? 0.25 : 0.05)),
    90: calculateHorizon(90, 0.10 + (isEpidemicSurge ? 0.35 : 0.08)),
  };

  const explainableFactors: string[] = [
    `Baseline consumption: ${medicine.dailyConsumptionVelocity} ${medicine.unit}/day`,
    `Patient footfall growth trend: ${phc.footfallGrowthRate > 0 ? '+' : ''}${phc.footfallGrowthRate}% vs 30-day baseline`,
    `Local epidemiological vector risk: ${phc.environmentalFactors.dengueVectorRisk}`,
    `Safety buffer threshold: ${medicine.safetyStockThreshold} ${medicine.unit} (Current runway: ${medicine.daysRemaining} days)`
  ];

  if (phc.environmentalFactors.rainfallMm > 30) {
    explainableFactors.push(`Monsoon precipitation factor (+${phc.environmentalFactors.rainfallMm}mm) accelerating waterborne and fever cases.`);
  }

  return {
    medicine,
    horizons,
    explainableFactors
  };
}
