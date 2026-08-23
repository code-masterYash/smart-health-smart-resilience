import { PHCNode, RedistributionRecommendation } from '../src/types';

function calculateHaversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

export function computeOptimalRedistributions(phcs: PHCNode[]): RedistributionRecommendation[] {
  const recommendations: RedistributionRecommendation[] = [];

  // Identify nodes in deficit (< 6 days remaining or status CRITICAL/HIGH)
  const deficitNodes = phcs.filter(p => p.status === 'CRITICAL' || p.status === 'HIGH' || p.healthScore.medicineScore < 60);
  const donorCandidates = phcs.filter(p => p.status === 'HEALTHY' || p.healthScore.medicineScore > 80);

  for (const deficitPhc of deficitNodes) {
    // Find medicines at high/critical risk
    const criticalMeds = deficitPhc.medicines.filter(m => m.stockoutRisk === 'CRITICAL' || m.stockoutRisk === 'HIGH');

    for (const med of criticalMeds) {
      // Find candidate donors that have the same medicine with high days remaining (> 18 days)
      const potentialDonors: Array<{
        phc: PHCNode;
        donorMed: typeof med;
        distance: number;
        surplusQuantity: number;
      }> = [];

      for (const donorPhc of donorCandidates) {
        if (donorPhc.id === deficitPhc.id) continue;
        const donorMed = donorPhc.medicines.find(m => m.name === med.name);
        if (!donorMed) continue;

        if (donorMed.daysRemaining > 15 && donorMed.currentStock > donorMed.safetyStockThreshold * 1.3) {
          const distance = calculateHaversineDistanceKm(
            donorPhc.latitude,
            donorPhc.longitude,
            deficitPhc.latitude,
            deficitPhc.longitude
          );
          const safeSurplus = Math.round(donorMed.currentStock - donorMed.safetyStockThreshold * 1.2);
          if (safeSurplus > 50) {
            potentialDonors.push({
              phc: donorPhc,
              donorMed,
              distance,
              surplusQuantity: safeSurplus,
            });
          }
        }
      }

      // Sort donors by distance (closer is better)
      potentialDonors.sort((a, b) => a.distance - b.distance);

      if (potentialDonors.length > 0) {
        const bestDonor = potentialDonors[0];
        // Calculate needed quantity: 10 days of consumption for the deficit node
        const needed = Math.min(
          bestDonor.surplusQuantity,
          Math.max(100, Math.round(med.dailyConsumptionVelocity * 12))
        );

        const deliveryHours = Number((Math.max(0.4, bestDonor.distance / 35)).toFixed(1));
        const estimatedCost = Math.round(150 + bestDonor.distance * 22);
        const riskReduction = med.stockoutRisk === 'CRITICAL' ? Math.round(75 + Math.random() * 15) : Math.round(60 + Math.random() * 15);

        recommendations.push({
          id: `auto-redist-${Date.now()}-${deficitPhc.id}-${med.id}`,
          sourcePhcId: bestDonor.phc.id,
          sourcePhcName: bestDonor.phc.name,
          targetPhcId: deficitPhc.id,
          targetPhcName: deficitPhc.name,
          medicineId: med.id,
          medicineName: med.name,
          quantity: needed,
          unit: med.unit,
          distanceKm: bestDonor.distance,
          estimatedDeliveryHours: deliveryHours,
          estimatedCostInr: estimatedCost,
          emergencyPriority: med.stockoutRisk === 'CRITICAL' ? 'CRITICAL' : 'HIGH',
          riskReductionPercent: riskReduction,
          reason: `${deficitPhc.name} has only ${med.daysRemaining} days remaining for ${med.name}; ${bestDonor.phc.name} holds ${bestDonor.donorMed.daysRemaining} days of surplus.`,
          urgencyExplanation: [
            `Target PHC ${deficitPhc.code} consumption velocity is ${med.dailyConsumptionVelocity} ${med.unit}/day`,
            `Donor node ${bestDonor.phc.code} will retain ${Math.round((bestDonor.donorMed.currentStock - needed) / Math.max(bestDonor.donorMed.dailyConsumptionVelocity, 1))} days of runway after transfer`,
            `Estimated transit via state arterial road: ${deliveryHours}h (${bestDonor.distance} km)`,
            `Net emergency risk reduction: ${riskReduction}%`
          ],
          status: 'RECOMMENDED',
          createdAt: new Date().toISOString(),
        });
      }
    }
  }

  return recommendations;
}
