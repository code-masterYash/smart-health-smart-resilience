import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_PHCS,
  INITIAL_ALERTS,
  INITIAL_REDISTRIBUTIONS,
  INITIAL_ANOMALIES,
  INITIAL_FEDERATED_ROUNDS,
  INITIAL_FEDERATED_NODES,
  INITIAL_BRICS_NODES,
  INITIAL_AUDIT_LOGS,
  calculatePhcHealthScore,
  generateMedicines
} from './server/data';
import { generateMedicineForecast } from './server/forecasting';
import { computeOptimalRedistributions } from './server/optimization';
import { runEmergencySimulation } from './server/emergencySimulation';
import { processHealthcareCopilotQuery } from './server/geminiCopilot';
import { PHCNode, AlertItem, RedistributionRecommendation, AuditLog, FederatedRoundMetric, SimulationScenarioRequest, OfflineSyncPayload, NationalOverviewSummary } from './src/types';

dotenv.config();

// In-Memory mutable platform state
let phcsState: PHCNode[] = JSON.parse(JSON.stringify(INITIAL_PHCS));
let alertsState: AlertItem[] = JSON.parse(JSON.stringify(INITIAL_ALERTS));
let redistributionsState: RedistributionRecommendation[] = JSON.parse(JSON.stringify(INITIAL_REDISTRIBUTIONS));
let anomaliesState = JSON.parse(JSON.stringify(INITIAL_ANOMALIES));
let federatedRoundsState: FederatedRoundMetric[] = JSON.parse(JSON.stringify(INITIAL_FEDERATED_ROUNDS));
let federatedNodesState = JSON.parse(JSON.stringify(INITIAL_FEDERATED_NODES));
let bricsNodesState = JSON.parse(JSON.stringify(INITIAL_BRICS_NODES));
let auditLogsState: AuditLog[] = JSON.parse(JSON.stringify(INITIAL_AUDIT_LOGS));

function calculateNationalSummary(): NationalOverviewSummary {
  const total = phcsState.length;
  const critical = phcsState.filter(p => p.status === 'CRITICAL').length;
  const highOrWarn = phcsState.filter(p => p.status === 'WARNING' || p.status === 'HIGH').length;
  const healthy = phcsState.filter(p => p.status === 'HEALTHY').length;

  const avgScore = Math.round(phcsState.reduce((acc, p) => acc + p.healthScore.overall, 0) / Math.max(1, total));
  const avgBedOccupancy = Math.round(phcsState.reduce((acc, p) => acc + p.beds.overallOccupancyPercent, 0) / Math.max(1, total));
  const avgStaffAttendance = Math.round(phcsState.reduce((acc, p) => acc + p.staff.overallAttendancePercent, 0) / Math.max(1, total));
  const totalFootfall = phcsState.reduce((acc, p) => acc + p.dailyPatientFootfall, 0);

  let stockoutRisksCount = 0;
  let predictedCriticalStockouts72h = 0;
  let nearExpiryCount = 0;

  for (const phc of phcsState) {
    for (const m of phc.medicines) {
      if (m.stockoutRisk === 'CRITICAL' || m.stockoutRisk === 'HIGH') {
        stockoutRisksCount++;
      }
      if (m.daysRemaining <= 3) {
        predictedCriticalStockouts72h++;
      }
      if (m.daysToExpiry <= 30) {
        nearExpiryCount++;
      }
    }
  }

  return {
    totalPhcs: total,
    activePhcs: total,
    criticalPhcs: critical,
    warningPhcs: highOrWarn,
    healthyPhcs: healthy,
    nationalReadinessScore: avgScore,
    medicineStockoutRisksCount: stockoutRisksCount,
    avgBedOccupancyPercent: avgBedOccupancy,
    avgStaffAttendancePercent: avgStaffAttendance,
    totalPatientFootfallToday: totalFootfall,
    activeEmergencyAlertsCount: alertsState.filter(a => a.status === 'ACTIVE').length,
    pendingRedistributionsCount: redistributionsState.filter(r => r.status === 'RECOMMENDED').length,
    predictedCriticalStockoutsIn72Hours: predictedCriticalStockouts72h,
    nearExpiryMedicinesCount: nearExpiryCount,
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // 1. Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
  });

  // 2. National Overview Summary
  app.get('/api/overview', (req, res) => {
    const summary = calculateNationalSummary();
    res.json(summary);
  });

  // 3. List all PHCs
  app.get('/api/phcs', (req, res) => {
    res.json(phcsState);
  });

  // 4. Get single PHC Digital Twin with deep forecasts
  app.get('/api/phcs/:id', (req, res) => {
    const phc = phcsState.find(p => p.id === req.params.id);
    if (!phc) {
      return res.status(404).json({ error: 'PHC node not found' });
    }

    const medicineForecasts = phc.medicines.map(m => generateMedicineForecast(phc, m));
    const activeAlerts = alertsState.filter(a => a.phcId === phc.id);
    const relatedRedistributions = redistributionsState.filter(
      r => r.sourcePhcId === phc.id || r.targetPhcId === phc.id
    );

    res.json({
      phc,
      medicineForecasts,
      activeAlerts,
      relatedRedistributions,
    });
  });

  // 5. Medicine demand forecasts across all or selected PHC
  app.get('/api/forecasts', (req, res) => {
    const phcId = req.query.phcId as string;
    if (phcId) {
      const phc = phcsState.find(p => p.id === phcId);
      if (!phc) return res.status(404).json({ error: 'PHC not found' });
      const forecasts = phc.medicines.map(m => generateMedicineForecast(phc, m));
      return res.json(forecasts);
    }

    const allForecasts = phcsState.flatMap(p =>
      p.medicines.map(m => ({
        phcId: p.id,
        phcName: p.name,
        district: p.district,
        ...generateMedicineForecast(p, m)
      }))
    );
    res.json(allForecasts);
  });

  // 6. Alerts API
  app.get('/api/alerts', (req, res) => {
    res.json(alertsState);
  });

  app.patch('/api/alerts/:id/status', (req, res) => {
    const { id } = req.params;
    const { status, assignedTo, userRole, userName } = req.body;
    const alert = alertsState.find(a => a.id === id);
    if (!alert) return res.status(404).json({ error: 'Alert not found' });

    alert.status = status || alert.status;
    if (assignedTo) alert.assignedTo = assignedTo;

    // Log to audit
    auditLogsState.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userRole: userRole || 'NATIONAL_ADMIN',
      userName: userName || 'Authorized Officer',
      action: `ALERT_${status}`,
      details: `Alert "${alert.title}" updated to ${status}. Assigned to: ${assignedTo || 'Unassigned'}`,
      ipAddress: req.ip || '127.0.0.1',
      nodeAffected: alert.phcId,
      status: 'SUCCESS'
    });

    res.json(alert);
  });

  // 7. Resource Redistribution Recommendations
  app.get('/api/redistributions', (req, res) => {
    // Refresh recommendations based on latest state if empty
    if (redistributionsState.length === 0) {
      redistributionsState = computeOptimalRedistributions(phcsState);
    }
    res.json(redistributionsState);
  });

  app.post('/api/redistributions/recalculate', (req, res) => {
    const fresh = computeOptimalRedistributions(phcsState);
    // Merge new with existing approved
    const existingApproved = redistributionsState.filter(r => r.status !== 'RECOMMENDED');
    redistributionsState = [...existingApproved, ...fresh];
    res.json(redistributionsState);
  });

  app.post('/api/redistributions/:id/action', (req, res) => {
    const { id } = req.params;
    const { action, modifiedQuantity, approvedBy, userRole } = req.body; // APPROVE, REJECT, MODIFY
    const item = redistributionsState.find(r => r.id === id);
    if (!item) return res.status(404).json({ error: 'Recommendation not found' });

    if (action === 'APPROVE') {
      item.status = 'APPROVED';
      item.approvedBy = approvedBy || 'Dr. Health Officer';
      item.approvedAt = new Date().toISOString();
      item.trackingNumber = `HG-TR-${Math.floor(100000 + Math.random() * 900000)}`;

      // Execute simulated transfer in local state
      const source = phcsState.find(p => p.id === item.sourcePhcId);
      const target = phcsState.find(p => p.id === item.targetPhcId);
      if (source && target) {
        const sourceMed = source.medicines.find(m => m.name === item.medicineName);
        const targetMed = target.medicines.find(m => m.name === item.medicineName);
        if (sourceMed && targetMed) {
          sourceMed.currentStock = Math.max(0, sourceMed.currentStock - item.quantity);
          sourceMed.daysRemaining = Number((sourceMed.currentStock / Math.max(sourceMed.dailyConsumptionVelocity, 1)).toFixed(1));
          targetMed.currentStock += item.quantity;
          targetMed.daysRemaining = Number((targetMed.currentStock / Math.max(targetMed.dailyConsumptionVelocity, 1)).toFixed(1));
          if (targetMed.daysRemaining > 8) {
            targetMed.stockoutRisk = 'HEALTHY';
          }
        }
        // Recalculate health scores
        target.healthScore = calculatePhcHealthScore(target.medicines, target.beds, target.staff, target.footfallGrowthRate);
        if (target.healthScore.overall > 65 && target.status === 'CRITICAL') {
          target.status = 'WARNING';
        }
      }
    } else if (action === 'REJECT') {
      item.status = 'REJECTED';
    } else if (action === 'MODIFY') {
      if (modifiedQuantity) {
        item.quantity = Number(modifiedQuantity);
      }
      item.status = 'APPROVED';
      item.approvedBy = approvedBy || 'Dr. Health Officer';
      item.approvedAt = new Date().toISOString();
      item.trackingNumber = `HG-TR-${Math.floor(100000 + Math.random() * 900000)}`;
    }

    auditLogsState.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userRole: userRole || 'STATE_ADMIN',
      userName: approvedBy || 'Authorized Officer',
      action: `REDISTRIBUTION_${action}`,
      details: `${action} transfer of ${item.quantity} ${item.unit} ${item.medicineName} from ${item.sourcePhcName} to ${item.targetPhcName}.`,
      ipAddress: req.ip || '127.0.0.1',
      nodeAffected: item.targetPhcId,
      status: 'SUCCESS'
    });

    res.json(item);
  });

  // 8. Outbreak Anomalies
  app.get('/api/anomalies', (req, res) => {
    res.json(anomaliesState);
  });

  // 9. What-If Emergency Simulator
  app.post('/api/simulate', (req, res) => {
    const request = req.body as SimulationScenarioRequest;
    const result = runEmergencySimulation(phcsState, request);

    auditLogsState.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userRole: 'NATIONAL_ADMIN',
      userName: 'Emergency Ops Specialist',
      action: 'EMERGENCY_SIMULATION_EXECUTED',
      details: `Executed scenario: ${result.scenarioName} for ${request.targetDistrict}. Predicted surge: +${result.predictedPatientSurge} patients, ${result.recommendedRedistributions.length} mitigations calculated.`,
      ipAddress: req.ip || '127.0.0.1',
      nodeAffected: request.targetDistrict,
      status: 'SUCCESS'
    });

    res.json(result);
  });

  // 10. Federated Learning State & Round Progression
  app.get('/api/federated', (req, res) => {
    res.json({
      rounds: federatedRoundsState,
      nodes: federatedNodesState,
      latestMetrics: federatedRoundsState[federatedRoundsState.length - 1],
    });
  });

  app.post('/api/federated/trigger-round', (req, res) => {
    const lastRound = federatedRoundsState[federatedRoundsState.length - 1];
    const newRoundNumber = lastRound ? lastRound.roundNumber + 1 : 1;
    const prevAccuracy = lastRound ? lastRound.globalModelAccuracy : 80;
    const prevLoss = lastRound ? lastRound.avgLocalLoss : 0.5;

    const nextAccuracy = Number(Math.min(98.6, prevAccuracy + (100 - prevAccuracy) * 0.22).toFixed(2));
    const nextLoss = Number(Math.max(0.08, prevLoss * 0.82).toFixed(3));
    const nextEpsilon = Number(((lastRound?.privacyEpsilon || 1.0) + 0.25).toFixed(2));

    const newRound: FederatedRoundMetric = {
      roundNumber: newRoundNumber,
      participatingNodes: 8,
      globalModelAccuracy: nextAccuracy,
      avgLocalLoss: nextLoss,
      privacyEpsilon: nextEpsilon,
      communicationBandwidthKb: Math.round(135 + Math.random() * 15),
      rawPatientDataTransferredBytes: 0, // MUST ALWAYS BE ZERO!
      timestamp: new Date().toISOString(),
      convergenceStatus: nextAccuracy > 96 ? 'OPTIMAL' : 'CONVERGING',
    };

    federatedRoundsState.push(newRound);

    // Update node local metrics
    for (const node of federatedNodesState) {
      node.localAccuracy = Number((nextAccuracy + (Math.random() * 1.2 - 0.6)).toFixed(1));
      node.localLoss = Number((nextLoss + (Math.random() * 0.02 - 0.01)).toFixed(3));
      node.lastGradientSentAt = new Date().toISOString();
      node.status = 'ONLINE_SYNCED';
    }

    auditLogsState.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userRole: 'NATIONAL_ADMIN',
      userName: 'FEDERATED_COORDINATOR_ENGINE',
      action: 'FEDERATED_TRAINING_ROUND_COMPLETED',
      details: `Round ${newRoundNumber} converged. Global accuracy: ${nextAccuracy}%, Local loss: ${nextLoss}, ε-privacy: ${nextEpsilon}. Raw patient records transferred: 0 bytes.`,
      ipAddress: '127.0.0.1',
      nodeAffected: 'FEDERATED_AGGREGATOR',
      status: 'SUCCESS'
    });

    res.json({
      round: newRound,
      allRounds: federatedRoundsState,
      nodes: federatedNodesState
    });
  });

  // 11. BRICS Collaborative AI Network
  app.get('/api/brics', (req, res) => {
    res.json({
      nodes: bricsNodesState,
      globalConsensusAccuracy: 95.8,
      privacyGuarantees: 'Zero Patient-Level Data Egress | Homomorphic Encryption Enabled | Local Enclave Verified',
      participatingCentresTotal: bricsNodesState.reduce((acc: number, n: any) => acc + n.participatingHealthCentres, 0)
    });
  });

  // 12. Multilingual AI Healthcare Copilot
  app.post('/api/copilot', async (req, res) => {
    try {
      const response = await processHealthcareCopilotQuery(
        req.body,
        phcsState,
        alertsState,
        redistributionsState
      );
      res.json(response);
    } catch (err: any) {
      res.status(500).json({ error: err?.message || 'Copilot query failed' });
    }
  });

  // 13. Offline Sync Simulation Endpoint
  app.post('/api/sync', (req, res) => {
    const payload = req.body as OfflineSyncPayload;
    const targetPhc = phcsState.find(p => p.id === payload.phcId);

    if (targetPhc) {
      // Process medicine transactions
      for (const tx of payload.transactions || []) {
        const med = targetPhc.medicines.find(m => m.id === tx.medicineId);
        if (med) {
          med.currentStock = Math.max(0, med.currentStock - tx.quantityUsed);
          med.daysRemaining = Number((med.currentStock / Math.max(med.dailyConsumptionVelocity, 1)).toFixed(1));
        }
      }

      // Update patient registrations
      if (payload.patientRegistrations && payload.patientRegistrations.length > 0) {
        targetPhc.dailyPatientFootfall += payload.patientRegistrations.length;
      }

      targetPhc.lastSyncedAt = new Date().toISOString();
      targetPhc.healthScore = calculatePhcHealthScore(
        targetPhc.medicines,
        targetPhc.beds,
        targetPhc.staff,
        targetPhc.footfallGrowthRate
      );
    }

    auditLogsState.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userRole: 'PHC_OFFICER',
      userName: `Officer @ ${targetPhc ? targetPhc.code : payload.phcId}`,
      action: 'OFFLINE_BATCH_SYNC',
      details: `Successfully synchronized ${payload.transactions?.length || 0} inventory logs and ${payload.patientRegistrations?.length || 0} patient records from local edge storage.`,
      ipAddress: req.ip || '10.22.4.88',
      nodeAffected: payload.phcId,
      status: 'SUCCESS'
    });

    res.json({
      status: 'SUCCESS',
      syncedAt: new Date().toISOString(),
      recordsProcessed: (payload.transactions?.length || 0) + (payload.patientRegistrations?.length || 0),
      phcUpdated: targetPhc ? targetPhc.id : null
    });
  });

  // 14. Audit Logs API
  app.get('/api/audit-logs', (req, res) => {
    res.json(auditLogsState);
  });

  // 15. Demo Mode Trigger & Reset
  app.post('/api/demo/trigger-dengue-emergency', (req, res) => {
    // Inject acute Dengue vector outbreak in Visakhapatnam & Anakapalle
    const bheemili = phcsState.find(p => p.id === 'phc-204');
    const anakapalle = phcsState.find(p => p.id === 'phc-218');

    if (bheemili) {
      bheemili.dailyPatientFootfall = 295;
      bheemili.footfallGrowthRate = 58;
      bheemili.beds.overallOccupancyPercent = 98;
      bheemili.status = 'CRITICAL';
      const paracetamol = bheemili.medicines.find(m => m.name.includes('Paracetamol'));
      if (paracetamol) {
        paracetamol.currentStock = 620;
        paracetamol.daysRemaining = 1.1;
        paracetamol.stockoutRisk = 'CRITICAL';
      }
      const iv = bheemili.medicines.find(m => m.name.includes('IV Ringer'));
      if (iv) {
        iv.currentStock = 85;
        iv.daysRemaining = 0.9;
        iv.stockoutRisk = 'CRITICAL';
      }
      bheemili.healthScore = calculatePhcHealthScore(bheemili.medicines, bheemili.beds, bheemili.staff, 58);
    }

    if (anakapalle) {
      anakapalle.status = 'CRITICAL';
      anakapalle.dailyPatientFootfall = 260;
      anakapalle.footfallGrowthRate = 45;
      anakapalle.beds.overallOccupancyPercent = 94;
      anakapalle.healthScore = calculatePhcHealthScore(anakapalle.medicines, anakapalle.beds, anakapalle.staff, 45);
    }

    // Auto-generate fresh redistribution plans
    redistributionsState = computeOptimalRedistributions(phcsState);

    // Add alert
    alertsState.unshift({
      id: `alt-live-${Date.now()}`,
      severity: 'CRITICAL',
      status: 'ACTIVE',
      title: 'LIVE EMERGENCY TRIGGERED: Massive Dengue & Hydration Crunch',
      phcId: 'phc-204',
      phcName: 'PHC Bheemunipatnam (Bheemili)',
      district: 'Visakhapatnam',
      category: 'OUTBREAK',
      description: 'Acute +58% patient surge detected. IV fluids and Paracetamol supply depleted under 24-hour runway threshold.',
      rootCauses: [
        'Sudden monsoon runoff vector multiplication',
        'Patient footfall jumped from 175 -> 295 daily admissions',
        'Immediate cross-facility replenishment required'
      ],
      recommendedAction: 'Approve AI Auto-Redistribution REDIST-101 and deploy emergency mutual-aid transit.',
      timestamp: new Date().toISOString()
    });

    auditLogsState.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userRole: 'NATIONAL_ADMIN',
      userName: 'DEMO_CONTROLLER',
      action: 'LIVE_EMERGENCY_SIMULATION_TRIGGERED',
      details: 'Injected live acute Dengue Outbreak event across coastal belt. AI predictions and redistribution engines triggered automatically.',
      ipAddress: '127.0.0.1',
      nodeAffected: 'phc-204',
      status: 'WARNING'
    });

    res.json({
      status: 'EMERGENCY_TRIGGERED',
      affectedPhcs: ['phc-204', 'phc-218'],
      recommendationsGenerated: redistributionsState.length
    });
  });

  app.post('/api/demo/reset', (req, res) => {
    phcsState = JSON.parse(JSON.stringify(INITIAL_PHCS));
    alertsState = JSON.parse(JSON.stringify(INITIAL_ALERTS));
    redistributionsState = JSON.parse(JSON.stringify(INITIAL_REDISTRIBUTIONS));
    anomaliesState = JSON.parse(JSON.stringify(INITIAL_ANOMALIES));
    federatedRoundsState = JSON.parse(JSON.stringify(INITIAL_FEDERATED_ROUNDS));
    auditLogsState = JSON.parse(JSON.stringify(INITIAL_AUDIT_LOGS));

    res.json({ status: 'RESET_SUCCESS' });
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HEALTHGRID AI Backend Server running at http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start HEALTHGRID AI server:', err);
});
